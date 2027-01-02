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
  const payload = cfg.template
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: cfg.template,
          language: { code: cfg.lang },
          components: [{ type: "body", parameters: [l.orderNo, l.items, l.city, l.total].map((text) => ({ type: "text", text })) }],
        },
      }
    : { messaging_product: "whatsapp", to, type: "text", text: { body: alertText(l, orderId), preview_url: false } };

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
    const results = await Promise.all(numbers.map((n) => sendOne(cfg, n, lines, order.id)));
    const failed = results.filter((ok) => !ok).length;
    if (failed) console.error(`[whatsapp] ${failed} of ${numbers.length} alerts for ${lines.orderNo} were not sent`);
  } catch (e) {
    console.error("[whatsapp] alert skipped", e instanceof Error ? e.name : "unknown");
  }
}

/** Admin "Send test message": a sample alert to the saved numbers. */
export async function sendTestAlert(): Promise<{ configured: boolean; sent: number; total: number }> {
  const cfg = config();
  if (!cfg) return { configured: false, sent: 0, total: 0 };
  const { numbers } = await alertSettings();
  const lines: AlertLines = { orderNo: "RC-TEST", items: "1 × Test watch (Black)", city: "Lahore", total: formatPrice(0) };
  const results = await Promise.all(numbers.map((n) => sendOne(cfg, n, lines, 0)));
  return { configured: true, sent: results.filter(Boolean).length, total: numbers.length };
}
