import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { addCategory } from "@/server/admin-catalog";

export const categoryFields = {
  name: z.string().trim().min(2).max(60),
  sortOrder: z.number().int().min(0).max(1000),
  active: z.boolean(),
};

const create = z.strictObject({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(40),
  name: categoryFields.name,
  sortOrder: categoryFields.sortOrder.optional(),
  active: categoryFields.active.optional(),
});

/** POST /api/v1/admin/categories: add a category. admin only. */
export const POST = route({ auth: ["admin"], body: create }, async ({ user, body }) => json(await addCategory(body, user!), 201));
