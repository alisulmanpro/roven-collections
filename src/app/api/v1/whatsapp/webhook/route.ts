import { createHmac, timingSafeEqual } from "node:crypto";
import { after, type NextRequest } from "next/server";
import { handleInbound, webhookConfig } from "@/server/notify/whatsapp";

export const dynamic = "force-dynamic";

const MAX_BODY = 256 * 1024;

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

const text = (body: string, status: number) =>
  new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

/**
 * GET /api/v1/whatsapp/webhook: Meta's one-time check when the webhook URL is saved in the app.
 * Answers with hub.challenge only when hub.verify_token matches ROVEN_WHATSAPP_VERIFY_TOKEN.
 */
export function GET(req: NextRequest) {
  const cfg = webhookConfig();
  const q = req.nextUrl.searchParams;
  const token = q.get("hub.verify_token") ?? "";
  const challenge = q.get("hub.challenge") ?? "";
  if (!cfg || q.get("hub.mode") !== "subscribe" || !same(token, cfg.verifyToken) || !/^[\w-]{1,200}$/.test(challenge)) return text("Forbidden", 403);
  return text(challenge, 200);
}

type Change = { field?: string; value?: { metadata?: { phone_number_id?: string }; messages?: { from?: string; type?: string; text?: { body?: string } }[] } };

/**
 * POST /api/v1/whatsapp/webhook: messages sent to the shop's number. Only calls signed with the
 * Meta app secret are read. Answers 200 at once and handles the messages after, as Meta expects.
 */
export async function POST(req: NextRequest) {
  const cfg = webhookConfig();
  if (!cfg) return text("Not configured", 404);
  const raw = await req.text();
  if (raw.length > MAX_BODY) return text("Too large", 413);
  const sig = req.headers.get("x-hub-signature-256") ?? "";
  const expected = `sha256=${createHmac("sha256", cfg.appSecret).update(raw, "utf8").digest("hex")}`;
  if (!same(sig, expected)) return text("Bad signature", 401);

  let data: { entry?: { changes?: Change[] }[] };
  try {
    data = JSON.parse(raw);
  } catch {
    return text("Bad request", 400);
  }
  const ours = process.env.ROVEN_WHATSAPP_PHONE_NUMBER_ID?.trim();
  const inbound: { from: string; text: string }[] = [];
  for (const entry of data.entry ?? []) {
    for (const change of entry.changes ?? []) {
      if (change.field !== "messages" || !change.value) continue;
      if (ours && change.value.metadata?.phone_number_id !== ours) continue;
      for (const m of change.value.messages ?? []) {
        if (typeof m.from === "string") inbound.push({ from: m.from, text: m.type === "text" ? String(m.text?.body ?? "").slice(0, 200) : "" });
      }
    }
  }
  if (inbound.length) after(async () => { for (const m of inbound.slice(0, 20)) await handleInbound(m.from, m.text); });
  return text("ok", 200);
}
