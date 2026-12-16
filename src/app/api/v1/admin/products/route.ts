import { z } from "zod";
import { watchLookSchema } from "@/lib/schemas";
import { json, route } from "@/server/api/handler";
import { decodeCursor, encodeCursor } from "@/server/api/cursor";
import { createProduct, listProducts } from "@/server/admin-catalog";

const query = z.strictObject({
  q: z.string().trim().max(60).optional(),
  active: z.enum(["true", "false", "all"]).default("all"),
  gender: z.enum(["men", "women", "unisex"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().max(20).optional(),
});

/** GET /api/v1/admin/products: all products, hidden ones too. admin, seo (cost price hidden for seo). */
export const GET = route({ auth: ["admin", "seo"], query }, async ({ user, query }) => {
  const { cursor, ...filters } = query;
  const { items, nextId } = await listProducts({ ...filters, afterId: decodeCursor(cursor) }, user!);
  return json({ items, nextCursor: nextId ? encodeCursor(nextId) : null });
});

const price = z.number().int().min(1).max(10_000_000).nullable();

export const productFields = {
  name: z.string().trim().min(2).max(80),
  kind: z.string().trim().min(2).max(80),
  gender: z.enum(["men", "women", "unisex"]),
  no: z.string().trim().min(1).max(10),
  price,
  oldPrice: price,
  costPrice: price,
  description: z.string().trim().max(2000).nullable(),
  tag: z.string().trim().max(24).nullable(),
  active: z.boolean(),
  look: watchLookSchema,
  categoryId: z.number().int().min(1).nullable(),
  seoTitle: z.string().trim().max(70).nullable(),
  seoDescription: z.string().trim().max(160).nullable(),
};

const create = z.strictObject({
  name: productFields.name,
  kind: productFields.kind,
  gender: productFields.gender,
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(80).optional(),
  no: productFields.no.optional(),
  price: price.optional(),
  oldPrice: price.optional(),
  costPrice: price.optional(),
  description: productFields.description.optional(),
  tag: productFields.tag.optional(),
  active: productFields.active.optional(),
  look: productFields.look.optional(),
  categoryId: productFields.categoryId.optional(),
  seoTitle: productFields.seoTitle.optional(),
  seoDescription: productFields.seoDescription.optional(),
});

/** POST /api/v1/admin/products: add a product. The web address is made from the name if not given. admin only. */
export const POST = route({ auth: ["admin"], body: create }, async ({ user, body }) => {
  return json(await createProduct(body, user!), 201);
});
