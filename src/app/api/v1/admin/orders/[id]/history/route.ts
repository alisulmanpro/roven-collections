import { json, route } from "@/server/api/handler";
import { getHistory, resolveOrderId } from "@/server/admin-orders";

/** GET /api/v1/admin/orders/{id}/history: every status change of one order. admin, developer. */
export const GET = route({ auth: ["admin", "developer"] }, async ({ params }) => {
  return json({ items: await getHistory(resolveOrderId(params.id)) });
});
