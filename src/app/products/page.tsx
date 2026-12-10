import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid } from "@/components/product-grid";
import { ProductGridSkeleton } from "@/components/skeletons";
import { categories, categoryTitle } from "@/lib/products";
import { categorySchema } from "@/lib/schemas";

type Props = { searchParams: Promise<{ category?: string; q?: string }> };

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

/** Dynamic page: reads the search params on every request. The grid streams in behind a skeleton. */
export default async function ProductsPage({ searchParams }: Props) {
  const { category, q } = await searchParams;
  const parsed = categorySchema.safeParse(category);
  const active = parsed.success ? parsed.data : undefined;
  const query = q?.slice(0, 60);

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-14 sm:px-10">
      <nav aria-label="Breadcrumb" className="flex gap-2.5 text-[13px] text-[#8a8478]"><Link className="nl" href="/">Home</Link>/<span className="text-umber">Products</span></nav>
      <h1 className="mt-6 font-display text-6xl leading-none font-bold uppercase sm:text-7xl">{query ? <>Search: <span className="font-serif font-normal normal-case italic text-goldd">{query}</span></> : <>{categoryTitle(active)}</>}</h1>

      <div className="mt-8 flex flex-wrap gap-2.5" role="group" aria-label="Filter by category">
        <Link href="/products" aria-current={!active} className={`border px-4 py-2.5 text-[13px] font-semibold transition ${!active ? "border-ink bg-ink text-paper" : "border-[#d9d0bd] bg-white hover:border-ink"}`}>All</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/products?category=${c.id}`} aria-current={active === c.id} className={`border px-4 py-2.5 text-[13px] font-semibold transition ${active === c.id ? "border-ink bg-ink text-paper" : "border-[#d9d0bd] bg-white hover:border-ink"}`}>{c.name}</Link>
        ))}
      </div>

      <div className="mt-10">
        <Suspense key={`${active}-${query}`} fallback={<ProductGridSkeleton />}>
          <ProductGrid category={active} q={query} />
        </Suspense>
      </div>
    </div>
  );
}
