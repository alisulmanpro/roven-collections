import { cachedJson, route } from "@/server/api/handler";
import { getCategories } from "@/server/catalog";

/** GET /api/v1/categories: active categories. */
export const GET = route({}, async ({ req }) => {
  const items = await getCategories();
  return cachedJson(req, { items: items.map((c) => ({ slug: c.id, name: c.name })) });
});
