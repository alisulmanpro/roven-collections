import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { err } from "@/server/api/errors";
import { saveSetting } from "@/server/admin-catalog";
import { ALERT_KEYS, parseAlertNumbers, webhookConfig, whatsappConfigured } from "@/server/notify/whatsapp";
import { db } from "@/lib/db";

const body = z.strictObject({ on: z.boolean(), numbers: z.string().max(300) });

/** GET /api/v1/admin/notifications: WhatsApp order alert settings and whether the keys are set. admin only. */
export const GET = route({ auth: ["admin"] }, async () => {
  const rows = await db().setting.findMany({ where: { key: { in: [ALERT_KEYS.on, ALERT_KEYS.numbers] } } });
  const get = (k: string) => rows.find((r) => r.key === k)?.value ?? "";
  return json({ on: get(ALERT_KEYS.on) === "on", numbers: parseAlertNumbers(get(ALERT_KEYS.numbers)), configured: whatsappConfigured(), webhook: webhookConfig() !== null });
});

/** PUT /api/v1/admin/notifications: switch alerts on or off and save who gets them. admin only. */
export const PUT = route({ auth: ["admin"], body }, async ({ user, body }) => {
  const numbers = parseAlertNumbers(body.numbers);
  if (body.on && numbers.length === 0) throw err.badRequest("Add at least one WhatsApp number, e.g. 0300 1234567.");
  await saveSetting(ALERT_KEYS.numbers, numbers.join(","), user!);
  await saveSetting(ALERT_KEYS.on, body.on ? "on" : "off", user!);
  return json({ on: body.on, numbers, configured: whatsappConfigured(), webhook: webhookConfig() !== null });
});
