import { z } from "zod";
import { cachedJson, route } from "@/server/api/handler";
import { err } from "@/server/api/errors";
import { queryProducts } from "@/server/catalog";

const query = z.strictObject({
  gender: z.enum(["men", "women", "unisex"]).optional(),
  category: z.enum(["men", "women", "unisex", "under-3000"]).optional(),
  q: z.string().trim().max(60).optional(),
  minPrice: z.coerce.number().int().min(0).max(10_000_000).optional(),
  maxPrice: z.coerce.number().int().min(0).max(10_000_000).optional(),
  sort: z.enum(["no", "-no", "price", "-price", "newest"]).default("no"),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  cursor: z.string().max(40).optional(),
});

/** The cursor is opaque to callers: it only says where the next page starts. */
const encode = (offset: number) => Buffer.from(String(offset)).toString("base64url");
function decode(cursor?: string): number {
  if (!cursor) return 0;
  const text = Buffer.from(cursor, "base64url").toString();
  const n = Number(text);
  if (!/^\d{1,6}$/.test(text) || n > 100_000) throw err.badRequest("The cursor is not valid.");
  return n;
}

/** GET /api/v1/products: active products with filters, sort and paging. */
export const GET = route({ query }, async ({ req, query }) => {
  const { cursor, ...filters } = query;
  const offset = decode(cursor);
  const { items, hasMore } = await queryProducts({ ...filters, offset });
  return cachedJson(req, {
    items: items.map(({ id, ...p }) => ({ slug: id, ...p })),
    nextCursor: hasMore ? encode(offset + query.limit) : null,
  });
});
