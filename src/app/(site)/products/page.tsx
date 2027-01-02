import type { Metadata } from "next";
import { getPublicSettings } from "@/server/catalog";
import { SEO_PAGE_KEYS } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { PriceFilter } from "@/components/price-filter";
import { ProductGrid } from "@/components/product-grid";
import { ProductGridSkeleton } from "@/components/skeletons";
import { categories, categoryTitle } from "@/lib/products";
import { categorySchema, type Category } from "@/lib/schemas";

type Params = { category?: string; q?: string; sort?: string; maxPrice?: string; page?: string };
type Props = { searchParams: Promise<Params> };

const SORTS = [
  { id: "no", label: "Featured" },
  { id: "price", label: "Price: low" },
  { id: "-price", label: "Price: high" },
  { id: "newest", label: "Newest" },
] as const;
type Sort = (typeof SORTS)[number]["id"];

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { category } = await searchParams;
  const parsed = categorySchema.safeParse(category);
  const title = parsed.success ? categoryTitle(parsed.data) : "All watches";
  // The SEO panel's text is for the plain "All watches" page; category pages keep their own titles.
  const s = parsed.success ? {} : await getPublicSettings();
  return {
    title: s[SEO_PAGE_KEYS.productsTitle] ? { absolute: s[SEO_PAGE_KEYS.productsTitle] } : title,
    description: s[SEO_PAGE_KEYS.productsDescription] || `${title} from Roven Collection. Order online and pay cash on delivery anywhere in Pakistan.`,
    alternates: { canonical: parsed.success ? `/products?category=${parsed.data}` : "/products" },
  };
}

/** Dynamic page: reads the URL on every request, asks the backend for the watches and streams them in behind a skeleton. */
export default async function ProductsPage({ searchParams }: Props) {
  const raw = await searchParams;
  const parsed = categorySchema.safeParse(raw.category);
  const category: Category | undefined = parsed.success ? parsed.data : undefined;
  const q = raw.q?.trim().slice(0, 60) || undefined;
  const sort: Sort = SORTS.some((s) => s.id === raw.sort) ? (raw.sort as Sort) : "no";
  const maxN = Number(raw.maxPrice);
  const maxPrice = Number.isInteger(maxN) && maxN >= 500 && maxN <= 10_000_000 ? maxN : undefined;
  const pageN = Number(raw.page);
  const page = Number.isInteger(pageN) && pageN >= 1 && pageN <= 500 ? pageN : 1;

  /** Same page with some parts of the URL changed. */
  const href = (o: { category?: Category | null; sort?: Sort; maxPrice?: number | null; page?: number } = {}) => {
    const p = new URLSearchParams();
    const c = o.category === undefined ? category : o.category;
    const s = o.sort ?? sort;
    const m = o.maxPrice === undefined ? maxPrice : o.maxPrice;
    if (c) p.set("category", c);
    if (q) p.set("q", q);
    if (s !== "no") p.set("sort", s);
    if (m) p.set("maxPrice", String(m));
    if (o.page && o.page > 1) p.set("page", String(o.page));
    const qs = p.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  const chip = (on: boolean) => `shrink-0 snap-start whitespace-nowrap rounded-full border px-4 py-2 text-[11px] font-semibold tracking-[.12em] uppercase transition sm:px-[18px] sm:py-2.5 sm:text-xs ${on ? "border-ink bg-ink text-white" : "border-[#d1d1d1] bg-white hover:border-ink"}`;
  // On phones each chip group is one row that scrolls sideways; on wider screens it wraps.
  const chipRow = "no-scrollbar -mx-5 flex snap-x gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0";

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 sm:px-10">
      <nav aria-label="Breadcrumb" className="flex gap-2.5 text-[13px] text-[#848484]"><Link className="nl" href="/">Home</Link>/<span className="text-umber">{q ? "Search" : categoryTitle(category)}</span></nav>
      <h1 className="mt-5 font-display text-6xl leading-[.95] font-bold uppercase sm:text-[84px]">{q ? <>Search: <span className="font-serif font-normal text-steel normal-case italic">{q}</span></> : categoryTitle(category)}</h1>

      <div className="mt-7 flex flex-wrap items-center gap-x-9 gap-y-4 overflow-hidden rounded-lg border border-line bg-white px-5 py-[18px]">
        <div role="group" aria-label="Filter by category" className={`${chipRow} w-full sm:w-auto`}>
          <Link href={href({ category: null })} aria-current={!category} className={chip(!category)}>All</Link>
          {categories.map((c) => <Link key={c.id} href={href({ category: c.id })} aria-current={category === c.id} className={chip(category === c.id)}>{c.name}</Link>)}
        </div>
        <div role="group" aria-label="Sort" className={`${chipRow} w-full sm:w-auto`}>
          {SORTS.map((s) => <Link key={s.id} href={href({ sort: s.id })} aria-current={sort === s.id} className={chip(sort === s.id)}>{s.label}</Link>)}
        </div>
        <PriceFilter value={maxPrice ?? null} category={category} q={q} sort={sort} />
      </div>

      <div className="mt-8">
        <Suspense key={`${category}-${q}-${sort}-${maxPrice}-${page}`} fallback={<ProductGridSkeleton />}>
          <ProductGrid query={{ category, q, sort, maxPrice }} page={page} pageHref={(p) => href({ page: p })} />
        </Suspense>
      </div>
    </div>
  );
}
