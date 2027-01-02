import "server-only";
import { db } from "@/lib/db";
import { siteConfig } from "@/lib/config";
import { formatPrice } from "@/lib/products";
import { orderNo } from "../orders";

/**
 * WhatsApp alerts to the shop when a new order comes in, through Meta's WhatsApp Cloud API.
 *
 * Off until the keys are set (in Vercel, never in the repo):
 * - ROVEN_WHATSAPP_TOKEN            permanent access token of the WhatsApp Business app
 * - ROVEN_WHATSAPP_PHONE_NUMBER_ID  id of the sending business number (not the number itself)
 * - ROVEN_WHATSAPP_TEMPLATE         optional: name of an approved message template with 4 body
 *                                   values (order no., items, city, total). Without a template,
 *                                   WhatsApp only delivers to numbers that messaged the shop in
 *                                   the last 24 hours.
 * - ROVEN_WHATSAPP_TEMPLATE_LANG    optional, default "en"
 *
 * Optional webhook (free plain-text alerts that never get lost), see `/api/v1/whatsapp/webhook`:
 * - ROVEN_WHATSAPP_VERIFY_TOKEN     any long random text, typed the same in the Meta app's webhook settings
 * - ROVEN_WHATSAPP_APP_SECRET       the Meta app's App secret, used to check that a webhook call is really from Meta
 * With both set and no template, an alert only goes out while the number's 24-hour window is open.
 * Otherwise it is held, and sent as soon as that number messages the shop again (for example "orders").
 *
 * Who gets alerts and whether they are on is set in Admin → Settings → Order alerts
 * (settings `order_alerts` = "on" | "off" and `order_alert_numbers` = 923XXXXXXXXX, comma separated).
 * The message never carries the customer's phone number or address; the team opens the order in the admin panel.
 */

const GRAPH = "https://graph.facebook.com/v21.0";
const TIMEOUT_MS = 8000;

export const ALERT_KEYS = { on: "order_alerts", numbers: "order_alert_numbers" } as const;

type Config = { token: string; phoneNumberId: string; template?: string; lang: string };

function config(): Config | null {
  const token = process.env.ROVEN_WHATSAPP_TOKEN?.trim();
  const phoneNumberId = process.env.ROVEN_WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!token || !phoneNumberId || !/^\d{5,20}$/.test(phoneNumberId)) return null;
  return { token, phoneNumberId, template: process.env.ROVEN_WHATSAPP_TEMPLATE?.trim() || undefined, lang: process.env.ROVEN_WHATSAPP_TEMPLATE_LANG?.trim() || "en" };
}

/** True when the keys are set. Says nothing about whether alerts are switched on. */
export const whatsappConfigured = (): boolean => config() !== null;

export type WebhookConfig = { verifyToken: string; appSecret: string };

/** Webhook keys, or null when the webhook is not set up. */
export function webhookConfig(): WebhookConfig | null {
  const verifyToken = process.env.ROVEN_WHATSAPP_VERIFY_TOKEN?.trim();
  const appSecret = process.env.ROVEN_WHATSAPP_APP_SECRET?.trim();
  if (!verifyToken || verifyToken.length < 16 || !appSecret) return null;
  return { verifyToken, appSecret };
}

/** WhatsApp allows plain text for 24 hours after the person's last message; keep a safety margin. */
const WINDOW_MS = 23.5 * 60 * 60 * 1000;
const MAX_HELD_PER_NUMBER = 50;
const HELD_SENT_AT_ONCE = 10;

/** Plain-text alerts wait for an open window only when the webhook tells us when windows open. */
const holdsAlerts = (cfg: Config): boolean => !cfg.template && webhookConfig() !== null;

async function windowOpen(number: string): Promise<boolean> {
  const c = await db().whatsappContact.findUnique({ where: { number } });
  return !!c && Date.now() - c.lastInboundAt.getTime() < WINDOW_MS;
}

async function hold(to: string, body: string): Promise<void> {
  await db().whatsappQueued.create({ data: { to, body } });
  // Keep the queue small: only the newest alerts per number; the rest stay in Admin → Orders.
  const old = await db().whatsappQueued.findMany({ where: { to }, orderBy: { createdAt: "desc" }, skip: MAX_HELD_PER_NUMBER, select: { id: true } });
  if (old.length) await db().whatsappQueued.deleteMany({ where: { id: { in: old.map((o) => o.id) } } });
}

/** Accepts "0300 1234567, +92 321 ..." and gives back valid 923XXXXXXXXX numbers, at most 5, no repeats. */
export function parseAlertNumbers(text: string): string[] {
  const out = new Set<string>();
  for (const part of text.split(/[,\n]/)) {
    const d = part.replace(/\D/g, "");
    const n = d.startsWith("92") ? d : d.startsWith("0") ? `92${d.slice(1)}` : d;
    if (/^923\d{9}$/.test(n)) out.add(n);
  }
  return [...out].slice(0, 5);
}

export type AlertLines = { orderNo: string; items: string; city: string; total: string };

/** The four values that go in the message (and in the template's {{1}} to {{4}}). */
export function alertLines(o: { id: number; shipCity: string; total: number | null; items: { productName: string; colour: string; qty: number }[] }): AlertLines {
  return {
    orderNo: orderNo(o.id),
    items: o.items.map((i) => `${i.qty} × ${i.productName} (${i.colour})`).join(", ").slice(0, 200),
    city: o.shipCity.slice(0, 60),
    total: o.total === null ? "Price on request" : formatPrice(o.total),
  };
}

export function alertText(l: AlertLines, orderId: number): string {
  return [
    `New order ${l.orderNo} on Roven Collection`,
    `Items: ${l.items}`,
    `City: ${l.city}`,
    `Total: ${l.total} (cash on delivery)`,
    ...(orderId > 0 ? [`Open: ${siteConfig.url}/admin/orders/${orderId}`] : []),
  ].join("\n");
}

async function sendOne(cfg: Config, to: string, l: AlertLines, orderId: number): Promise<boolean> {
  return cfg.template ? post(cfg, {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: cfg.template,
          language: { code: cfg.lang },
          components: [{ type: "body", parameters: [l.orderNo, l.items, l.city, l.total].map((text) => ({ type: "text", text })) }],
        },
      }) : sendText(cfg, to, alertText(l, orderId));
}

const sendText = (cfg: Config, to: string, body: string) =>
  post(cfg, { messaging_product: "whatsapp", to, type: "text", text: { body: body.slice(0, 4000), preview_url: false } });

async function post(cfg: Config, payload: object): Promise<boolean> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(`${GRAPH}/${cfg.phoneNumberId}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
      if (res.ok) return true;
      // 4xx other than rate limits will not get better on a retry.
      if (res.status < 500 && res.status !== 429) {
        console.error("[whatsapp] send refused", res.status);
        return false;
      }
    } catch (e) {
      console.error("[whatsapp] send failed", e instanceof Error ? e.name : "unknown");
    }
  }
  return false;
}

async function alertSettings(): Promise<{ on: boolean; numbers: string[] }> {
  const rows = await db().setting.findMany({ where: { key: { in: [ALERT_KEYS.on, ALERT_KEYS.numbers] } } });
  const get = (k: string) => rows.find((r) => r.key === k)?.value ?? "";
  return { on: get(ALERT_KEYS.on) === "on", numbers: parseAlertNumbers(get(ALERT_KEYS.numbers)) };
}

/**
 * Sends the new-order alert. Runs after the customer already has their answer, and never throws:
 * a WhatsApp problem must not touch the order. Test orders are skipped.
 */
export async function notifyNewOrder(orderId: number): Promise<void> {
  try {
    const cfg = config();
    if (!cfg) return;
    const { on, numbers } = await alertSettings();
    if (!on || numbers.length === 0) return;
    const order = await db().order.findUnique({
      where: { id: orderId },
      select: { id: true, shipCity: true, total: true, isTest: true, items: { select: { productName: true, colour: true, qty: true } } },
    });
    if (!order || order.isTest) return;
    const lines = alertLines(order);
    if (holdsAlerts(cfg)) {
      const body = alertText(lines, order.id);
      await Promise.all(numbers.map(async (n) => {
        if ((await windowOpen(n)) && (await sendText(cfg, n, body))) return;
        await hold(n, body);
      }));
      return;
    }
    const results = await Promise.all(numbers.map((n) => sendOne(cfg, n, lines, order.id)));
    const failed = results.filter((ok) => !ok).length;
    if (failed) console.error(`[whatsapp] ${failed} of ${numbers.length} alerts for ${lines.orderNo} were not sent`);
  } catch (e) {
    console.error("[whatsapp] alert skipped", e instanceof Error ? e.name : "unknown");
  }
}

/**
 * Admin "Send test message": a sample alert to the saved numbers. With the webhook on, a number
 * whose 24-hour window is closed is counted as `waiting` (nothing is held for a test).
 */
export async function sendTestAlert(): Promise<{ configured: boolean; sent: number; total: number; waiting: number }> {
  const cfg = config();
  if (!cfg) return { configured: false, sent: 0, total: 0, waiting: 0 };
  const { numbers } = await alertSettings();
  const lines: AlertLines = { orderNo: "RC-TEST", items: "1 × Test watch (Black)", city: "Lahore", total: formatPrice(0) };
  const holds = holdsAlerts(cfg);
  let sent = 0, waiting = 0;
  await Promise.all(numbers.map(async (n) => {
    if (holds && !(await windowOpen(n))) return void waiting++;
    if (await sendOne(cfg, n, lines, 0)) sent++;
  }));
  return { configured: true, sent, total: numbers.length, waiting };
}

/**
 * A message reached the shop's number (from the webhook). For an alert number: note that its
 * 24-hour window is open and send what was held. Other people's messages are ignored here; the
 * team answers them in WhatsApp as usual.
 */
export async function handleInbound(from: string, text: string): Promise<void> {
  try {
    const cfg = config();
    if (!cfg || !/^\d{8,15}$/.test(from)) return;
    const { numbers } = await alertSettings();
    if (!numbers.includes(from)) return;
    const now = new Date();
    await db().whatsappContact.upsert({ where: { number: from }, update: { lastInboundAt: now }, create: { number: from, lastInboundAt: now } });

    const held = await db().whatsappQueued.findMany({ where: { to: from }, orderBy: { createdAt: "asc" } });
    if (held.length === 0) {
      if (/^\s*(orders?|status)\s*$/i.test(text)) await sendText(cfg, from, "No held order alerts right now. New orders will come here as they arrive.");
      return;
    }
    const sentIds: number[] = [];
    for (const h of held.slice(0, HELD_SENT_AT_ONCE)) {
      if (!(await sendText(cfg, from, h.body))) break;
      sentIds.push(h.id);
    }
    const rest = held.length - HELD_SENT_AT_ONCE;
    if (sentIds.length === HELD_SENT_AT_ONCE && rest > 0) {
      await sendText(cfg, from, `${rest} more new order${rest === 1 ? "" : "s"} while you were away. Open ${siteConfig.url}/admin/orders to see them all.`);
      sentIds.push(...held.slice(HELD_SENT_AT_ONCE).map((h) => h.id));
    }
    if (sentIds.length) await db().whatsappQueued.deleteMany({ where: { id: { in: sentIds } } });
  } catch (e) {
    console.error("[whatsapp] inbound skipped", e instanceof Error ? e.name : "unknown");
  }
}
