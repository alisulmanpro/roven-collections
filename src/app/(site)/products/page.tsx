import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PriceFilter } from "@/components/price-filter";
import { ProductGrid } from "@/components/product-grid";
import { ProductGridSkeleton } from "@/components/skeletons";
import { categories, categoryTitle } from "@/lib/products";
import { categorySchema, type Category } from "@/lib/schemas";

type Params = { category?: string; q?: string; sort?: string; maxPrice?: string; limit?: string };
type Props = { searchParams: Promise<Params> };

const SORTS = [
  { id: "no", label: "Featured" },
  { id: "price", label: "Price: low" },
  { id: "-price", label: "Price: high" },
  { id: "newest", label: "Newest" },
] as const;
type Sort = (typeof SORTS)[number]["id"];
const STEP = 8;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { category } = await searchParams;
  const parsed = categorySchema.safeParse(category);
  const title = parsed.success ? categoryTitle(parsed.data) : "All watches";
  return {
    title,
    description: `${title} from Roven Collection. Order online and pay cash on delivery anywhere in Pakistan.`,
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
  const limitN = Number(raw.limit);
  const limit = Number.isInteger(limitN) && limitN >= STEP && limitN <= 48 ? limitN : STEP;

  /** Same page with some parts of the URL changed. */
  const href = (o: { category?: Category | null; sort?: Sort; maxPrice?: number | null; limit?: number } = {}) => {
    const p = new URLSearchParams();
    const c = o.category === undefined ? category : o.category;
    const s = o.sort ?? sort;
    const m = o.maxPrice === undefined ? maxPrice : o.maxPrice;
    if (c) p.set("category", c);
    if (q) p.set("q", q);
    if (s !== "no") p.set("sort", s);
    if (m) p.set("maxPrice", String(m));
    if (o.limit && o.limit > STEP) p.set("limit", String(o.limit));
    const qs = p.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  const chip = (on: boolean) => `rounded-full border px-[18px] py-2.5 text-xs font-semibold tracking-[.14em] uppercase transition ${on ? "border-ink bg-ink text-white" : "border-[#d1d1d1] bg-white hover:border-ink"}`;

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 sm:px-10">
      <nav aria-label="Breadcrumb" className="flex gap-2.5 text-[13px] text-[#848484]"><Link className="nl" href="/">Home</Link>/<span className="text-umber">{q ? "Search" : categoryTitle(category)}</span></nav>
      <h1 className="mt-5 font-display text-6xl leading-[.95] font-bold uppercase sm:text-[84px]">{q ? <>Search: <span className="font-serif font-normal text-steel normal-case italic">{q}</span></> : categoryTitle(category)}</h1>

      <div className="mt-7 flex flex-wrap items-center gap-x-9 gap-y-5 rounded-[20px] border border-line bg-white px-5 py-[18px]">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          <Link href={href({ category: null })} aria-current={!category} className={chip(!category)}>All</Link>
          {categories.map((c) => <Link key={c.id} href={href({ category: c.id })} aria-current={category === c.id} className={chip(category === c.id)}>{c.name}</Link>)}
        </div>
        <div role="group" aria-label="Sort" className="flex flex-wrap gap-2">
          {SORTS.map((s) => <Link key={s.id} href={href({ sort: s.id })} aria-current={sort === s.id} className={chip(sort === s.id)}>{s.label}</Link>)}
        </div>
        <PriceFilter value={maxPrice ?? null} category={category} q={q} sort={sort} />
      </div>

      <div className="mt-8">
        <Suspense key={`${category}-${q}-${sort}-${maxPrice}-${limit}`} fallback={<ProductGridSkeleton />}>
          <ProductGrid query={{ category, q, sort, maxPrice, limit, offset: 0 }} loadMoreHref={href({ limit: limit + STEP })} />
        </Suspense>
      </div>
    </div>
  );
}
