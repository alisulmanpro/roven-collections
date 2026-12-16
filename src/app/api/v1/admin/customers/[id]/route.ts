import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { err } from "@/server/api/errors";
import { eraseCustomer, getCustomer, updateCustomer } from "@/server/admin-customers";

function customerId(param: string): number {
  if (!/^\d{1,9}$/.test(param) || Number(param) < 1) throw err.notFound("Customer not found.");
  return Number(param);
}

/** GET /api/v1/admin/customers/{id}: one customer with all their orders. admin, developer (private details hidden). */
export const GET = route({ auth: ["admin", "developer"] }, async ({ user, params }) => {
  return json(await getCustomer(customerId(params.id), user!));
});

const patch = z
  .strictObject({
    name: z.string().trim().min(2).max(80).optional(),
    email: z.string().trim().toLowerCase().pipe(z.email().max(254)).nullable().optional(),
    notes: z.string().trim().max(1000).nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to change" });

/** PATCH /api/v1/admin/customers/{id}: change name, email or notes. admin only. */
export const PATCH = route({ auth: ["admin"], body: patch }, async ({ user, params, body }) => {
  const id = customerId(params.id);
  await updateCustomer(id, body, user!);
  return json(await getCustomer(id, user!));
});

/** DELETE /api/v1/admin/customers/{id}: privacy removal. Personal data is erased, orders and totals stay. admin only. */
export const DELETE = route({ auth: ["admin"] }, async ({ user, params }) => {
  await eraseCustomer(customerId(params.id), user!);
  return json({ ok: true });
});
