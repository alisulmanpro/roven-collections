import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { intParam } from "@/server/api/params";
import { deleteCategory, updateCategory } from "@/server/admin-catalog";
import { categoryFields } from "../route";

const patch = z
  .strictObject({
    name: categoryFields.name.optional(),
    sortOrder: categoryFields.sortOrder.optional(),
    active: categoryFields.active.optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to change" });

/** PATCH /api/v1/admin/categories/{id}: rename, reorder or hide a category. admin only. */
export const PATCH = route({ auth: ["admin"], body: patch }, async ({ user, params, body }) => {
  return json(await updateCategory(intParam(params.id, "Category"), body, user!));
});

/** DELETE /api/v1/admin/categories/{id}: delete an empty category. admin only. */
export const DELETE = route({ auth: ["admin"] }, async ({ user, params }) => {
  await deleteCategory(intParam(params.id, "Category"), user!);
  return json({ ok: true });
});
