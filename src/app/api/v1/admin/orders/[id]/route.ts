import { z } from "zod";
import { orderSchema } from "@/lib/schemas";
import { json, route } from "@/server/api/handler";
import { changeOrder, deleteTestOrder, getOrder, resolveOrderId } from "@/server/admin-orders";
import { normalisePhone } from "@/server/orders";

/** GET /api/v1/admin/orders/{id}: one order. {id} is RC-1001 or the plain number. admin, developer (private details hidden). */
export const GET = route({ auth: ["admin", "developer"] }, async ({ user, params }) => {
  return json(await getOrder(resolveOrderId(params.id), user!));
});

const patch = z
  .strictObject({
    status: z.enum(["new", "confirmed", "shipped", "delivered", "cancelled", "returned"]).optional(),
    note: z.string().trim().max(300).optional(),
    deliveryCharge: z.number().int().min(0).max(100_000).nullable().optional(),
    courier: z.string().trim().max(60).nullable().optional(),
    trackingNo: z.string().trim().max(80).nullable().optional(),
    adminNote: z.string().trim().max(1000).nullable().optional(),
    shipName: z.string().trim().min(2).max(80).optional(),
    shipPhone: orderSchema.shape.phone.optional(),
    shipCity: z.string().trim().min(2).max(60).optional(),
    shipAddress: z.string().trim().min(8).max(250).optional(),
  })
  .refine((v) => Object.keys(v).some((k) => k !== "note"), { message: "Send at least one field to change" });

/** PATCH /api/v1/admin/orders/{id}: change only the fields sent. A status change adds a history row. admin only. */
export const PATCH = route({ auth: ["admin"], body: patch }, async ({ user, params, body }) => {
  const id = resolveOrderId(params.id);
  const { shipPhone, ...rest } = body;
  await changeOrder(id, { ...rest, ...(shipPhone !== undefined && { shipPhone: normalisePhone(shipPhone) }) }, user!);
  return json(await getOrder(id, user!));
});

/** DELETE /api/v1/admin/orders/{id}: test orders only. admin only. */
export const DELETE = route({ auth: ["admin"] }, async ({ user, params }) => {
  await deleteTestOrder(resolveOrderId(params.id), user!);
  return json({ ok: true });
});
