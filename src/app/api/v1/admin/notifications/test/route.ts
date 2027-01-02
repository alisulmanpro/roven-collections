import { json, route } from "@/server/api/handler";
import { sendTestAlert } from "@/server/notify/whatsapp";

/** POST /api/v1/admin/notifications/test: send a sample order alert to the saved numbers. admin only. */
export const POST = route(
  { auth: ["admin"], rateLimit: [{ name: "alert-test", limit: 5, windowSec: 3600, by: (c) => c.user?.id ?? c.ip }] },
  async () => json(await sendTestAlert()),
);
