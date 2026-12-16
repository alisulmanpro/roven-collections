import { z } from "zod";
import { cachedJson, route } from "@/server/api/handler";
import { err } from "@/server/api/errors";
import { getProduct } from "@/server/catalog";

const slug = z.string().regex(/^[a-z0-9-]{1,80}$/);

/** GET /api/v1/products/{slug}: one product with photos and colours. */
export const GET = route({}, async ({ req, params }) => {
  const parsed = slug.safeParse(params.slug);
  if (!parsed.success) throw err.notFound("Product not found.");
  const product = await getProduct(parsed.data);
  if (!product) throw err.notFound("Product not found.");
  const { id, ...rest } = product;
  return cachedJson(req, { slug: id, ...rest });
});
