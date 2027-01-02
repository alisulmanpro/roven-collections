import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { db, hasDatabase } from "@/lib/db";
import { categories as staticCategories, filterProducts, staticProducts } from "@/lib/products";
import { watchLookSchema, type Category, type Product } from "@/lib/schemas";
import { SEO_PAGE_KEYS } from "@/lib/seo";

/** Cache tags. Admin APIs call revalidateTag() with these after a change. */
export const TAG = { products: "products", categories: "categories", settings: "settings", news: "news" } as const;
const ONE_HOUR = 3600;

/** After an admin change: the next visitor gets fresh data at once (no stale copy). */
export function refresh(tag: keyof typeof TAG): void {
  revalidateTag(TAG[tag], { expire: 0 });
}

export type ProductSummary = Product & { oldPrice: number | null; inStock: boolean };
export type ProductDetail = ProductSummary & {
  description: string | null;
  /** Set by the team in the admin panel; used for the page title and search snippet when filled in. */
  seoTitle: string | null;
  seoDescription: string | null;
  images: { url: string; alt: string | null }[];
  colours: { name: string; hex: string | null; inStock: boolean }[];
};

type Row = Prisma.ProductGetPayload<{ include: { images: true; colours: true } }>;

const include = {
  images: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
  colours: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
} satisfies Prisma.ProductInclude;

function toSummary(r: Row): ProductSummary {
  const look = watchLookSchema.safeParse(r.look);
  return {
    id: r.slug,
    no: r.no,
    name: r.name,
    kind: r.kind,
    gender: r.gender as Product["gender"],
    price: r.price,
    oldPrice: r.oldPrice,
    tag: r.tag ?? undefined,
    image: r.images[0]?.url,
    look: look.success ? look.data : { accent: "#b6b6b6", dial: "#141414", ink: "#f1f1f1" },
    // No colour rows means stock is not tracked for this product yet.
    inStock: r.colours.length === 0 || r.colours.some((c) => c.stock > 0),
  };
}

function toDetail(r: Row): ProductDetail {
  return {
    ...toSummary(r),
    description: r.description,
    seoTitle: r.seoTitle?.trim() || null,
    seoDescription: r.seoDescription?.trim() || null,
    images: r.images.map((i) => ({ url: i.url, alt: i.alt })),
    colours: r.colours.map((c) => ({ name: c.name, hex: c.hex, inStock: c.stock > 0 })),
  };
}

const staticSummary = (p: Product): ProductSummary => ({ ...p, oldPrice: null, inStock: true });

/** Runs a database read. If it fails, the site keeps working from the starter list. */
async function orFallback<T>(read: () => Promise<T>, fallback: () => T): Promise<T> {
  if (!hasDatabase) return fallback();
  try {
    return await read();
  } catch (e) {
    console.error("[catalog] database read failed, using the starter list:", e instanceof Error ? e.name : "unknown");
    return fallback();
  }
}

// ---- Cached reads (refreshed by tag, or after an hour) -------------------------

const cachedAll = unstable_cache(
  async () => (await db().product.findMany({ where: { active: true }, include, orderBy: [{ no: "asc" }, { id: "asc" }] })).map(toSummary),
  ["catalog-all"],
  { tags: [TAG.products], revalidate: ONE_HOUR },
);

const cachedOne = unstable_cache(
  async (slug: string) => {
    const r = await db().product.findFirst({ where: { slug, active: true }, include });
    return r ? toDetail(r) : null;
  },
  ["catalog-one"],
  { tags: [TAG.products], revalidate: ONE_HOUR },
);

const cachedCategories = unstable_cache(
  async () =>
    (await db().category.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] })).map((c) => ({
      id: c.slug,
      name: c.name,
    })),
  ["catalog-categories"],
  { tags: [TAG.categories], revalidate: ONE_HOUR },
);

/** Settings the website is allowed to show. Nothing else is ever public. */
export const PUBLIC_SETTINGS = ["announcement", "delivery_note", "news_speed", ...Object.values(SEO_PAGE_KEYS)] as const;

const cachedSettings = unstable_cache(
  async () => {
    const rows = await db().setting.findMany({ where: { key: { in: [...PUBLIC_SETTINGS] } } });
    return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<string, string>;
  },
  ["catalog-settings"],
  { tags: [TAG.settings], revalidate: ONE_HOUR },
);

const cachedNews = unstable_cache(
  async () =>
    (await db().newsItem.findMany({ where: { live: true }, orderBy: [{ sortOrder: "asc" }, { id: "desc" }], select: { id: true, text: true, link: true, endsAt: true } })),
  ["catalog-news"],
  { tags: [TAG.news], revalidate: 60 },
);

// ---- What the pages and APIs call -----------------------------------------------

export async function getProducts(): Promise<ProductSummary[]> {
  return orFallback(() => cachedAll(), () => staticProducts.map(staticSummary));
}

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  return orFallback(
    () => cachedOne(slug),
    () => {
      const p = staticProducts.find((x) => x.id === slug);
      return p ? { ...staticSummary(p), description: null, seoTitle: null, seoDescription: null, images: [], colours: [] } : null;
    },
  );
}

export async function allProductIds(): Promise<string[]> {
  return (await getProducts()).map((p) => p.id);
}

export async function getCategories(): Promise<{ id: string; name: string }[]> {
  return orFallback(
    () => cachedCategories(),
    () => staticCategories.map((c) => ({ id: c.id, name: c.name })),
  );
}

/**
 * Live news for the scrolling bar, in the order the admin set. Empty when nothing is live.
 * Items past their end time are dropped here, on every read, so an ended sale disappears
 * even while the cached list is still fresh.
 */
export async function getLiveNews(): Promise<{ id: number; text: string; link: string | null }[]> {
  const now = Date.now();
  const rows = await orFallback(() => cachedNews(), () => []);
  // unstable_cache stores JSON, so a date comes back as a string.
  return rows
    .filter((n) => !n.endsAt || new Date(n.endsAt).getTime() > now)
    .map(({ id, text, link }) => ({ id, text, link }));
}

export async function getPublicSettings(): Promise<Record<string, string>> {
  return orFallback(() => cachedSettings(), () => ({}));
}

// ---- Filtered list for GET /api/v1/products ---------------------------------------

export type ProductQuery = {
  gender?: "men" | "women" | "unisex";
  category?: Category;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  sort: "no" | "-no" | "price" | "-price" | "newest";
  limit: number;
  offset: number;
};

function where(f: ProductQuery): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [{ active: true }];
  if (f.gender) and.push({ gender: f.gender });
  if (f.category === "men" || f.category === "women" || f.category === "unisex") and.push({ gender: f.category });
  const max = f.category === "under-3000" ? Math.min(f.maxPrice ?? 2999, 2999) : f.maxPrice;
  if (f.minPrice !== undefined || max !== undefined) and.push({ price: { gte: f.minPrice, lte: max } });
  const q = f.q?.trim();
  if (q) {
    and.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { kind: { contains: q, mode: "insensitive" } },
        { no: { contains: q } },
      ],
    });
  }
  return { AND: and };
}

function orderBy(sort: ProductQuery["sort"]): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "-no": return [{ no: "desc" }, { id: "desc" }];
    case "price": return [{ price: { sort: "asc", nulls: "last" } }, { id: "asc" }];
    case "-price": return [{ price: { sort: "desc", nulls: "last" } }, { id: "asc" }];
    case "newest": return [{ createdAt: "desc" }, { id: "desc" }];
    default: return [{ no: "asc" }, { id: "asc" }];
  }
}

const cachedQuery = unstable_cache(
  async (f: ProductQuery) => {
    const [rows, total] = await Promise.all([
      db().product.findMany({
        where: where(f),
        include,
        orderBy: orderBy(f.sort),
        skip: f.offset,
        take: f.limit + 1, // one extra row tells us if there is a next page
      }),
      db().product.count({ where: where(f) }), // all matches, so the page numbers know how many pages there are
    ]);
    return { items: rows.slice(0, f.limit).map(toSummary), hasMore: rows.length > f.limit, total };
  },
  ["catalog-query"],
  { tags: [TAG.products], revalidate: ONE_HOUR },
);

export async function queryProducts(f: ProductQuery): Promise<{ items: ProductSummary[]; hasMore: boolean; total: number }> {
  return orFallback(
    () => cachedQuery(f),
    () => {
      let list = filterProducts(staticProducts, { category: f.category ?? f.gender, q: f.q });
      if (f.minPrice !== undefined) list = list.filter((p) => p.price !== null && p.price >= f.minPrice!);
      if (f.maxPrice !== undefined) list = list.filter((p) => p.price !== null && p.price <= f.maxPrice!);
      const slice = list.slice(f.offset, f.offset + f.limit + 1);
      return { items: slice.slice(0, f.limit).map(staticSummary), hasMore: slice.length > f.limit, total: list.length };
    },
  );
}
