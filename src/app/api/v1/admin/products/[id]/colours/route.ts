import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { intParam } from "@/server/api/params";
import { addColour } from "@/server/admin-catalog";

export const colourFields = {
  name: z.string().trim().min(1).max(40),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #d9b36c").nullable(),
  stock: z.number().int().min(0).max(100_000),
  sortOrder: z.number().int().min(0).max(100),
};

const create = z.strictObject({
  name: colourFields.name,
  hex: colourFields.hex.optional(),
  stock: colourFields.stock.optional(),
  sortOrder: colourFields.sortOrder.optional(),
});

/** POST /api/v1/admin/products/{id}/colours: add a colour with its stock. admin only. */
export const POST = route({ auth: ["admin"], body: create }, async ({ user, params, body }) => {
  return json(await addColour(intParam(params.id, "Product"), body, user!), 201);
});
