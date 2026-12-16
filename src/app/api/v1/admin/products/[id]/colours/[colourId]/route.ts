import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { intParam } from "@/server/api/params";
import { deleteColour, updateColour } from "@/server/admin-catalog";
import { colourFields } from "../route";

const patch = z
  .strictObject({
    name: colourFields.name.optional(),
    hex: colourFields.hex.optional(),
    stock: colourFields.stock.optional(),
    sortOrder: colourFields.sortOrder.optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to change" });

/** PATCH /api/v1/admin/products/{id}/colours/{colourId}: change colour name, hex or stock. admin only. */
export const PATCH = route({ auth: ["admin"], body: patch }, async ({ user, params, body }) => {
  return json(await updateColour(intParam(params.id, "Product"), intParam(params.colourId, "Colour"), body, user!));
});

/** DELETE /api/v1/admin/products/{id}/colours/{colourId}: remove a colour. admin only. */
export const DELETE = route({ auth: ["admin"] }, async ({ user, params }) => {
  await deleteColour(intParam(params.id, "Product"), intParam(params.colourId, "Colour"), user!);
  return json({ ok: true });
});
