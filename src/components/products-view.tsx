"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "./product-card";
import { categories, categoryTitle, filterProducts } from "@/lib/products";
import { categorySchema, type Product } from "@/lib/schemas";

export function ProductsView({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const parsed = categorySchema.safeParse(params.get("category"));
  const active = parsed.success ? parsed.data : undefined;
  const query = params.get("q")?.slice(0, 60) || undefined;
  const list = filterProducts(products, { category: active, q: query });

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-14 sm:px-10">
      <nav aria-label="Breadcrumb" className="flex gap-2.5 text-[13px] text-[#8a8478]"><Link className="nl" href="/">Home</Link>/<span className="text-umber">Products</span></nav>
      <h1 className="mt-6 font-serif text-5xl leading-tight sm:text-6xl">{query ? <>Search: <span className="italic text-goldd">{query}</span></> : categoryTitle(active)}</h1>

      <div className="mt-8 flex flex-wrap gap-2.5" role="group" aria-label="Filter by category">
        <Link href="/products" aria-current={!active} className={`rounded-full border px-4 py-2 text-[13px] font-medium transition ${!active ? "border-ink bg-ink text-paper" : "border-[#d9d0bd] bg-white hover:border-ink"}`}>All</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/products?category=${c.id}`} aria-current={active === c.id} className={`rounded-full border px-4 py-2 text-[13px] font-medium transition ${active === c.id ? "border-ink bg-ink text-paper" : "border-[#d9d0bd] bg-white hover:border-ink"}`}>{c.name}</Link>
        ))}
      </div>

      <div className="mt-10">
        {list.length === 0 ? (
          <p className="rounded-xl bg-card p-10 text-center text-mute">No watches match your search. Try a different word or <Link className="underline" href="/products">see all products</Link>.</p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-x-5 gap-y-6">
            {list.map((p, i) => <ProductCard key={p.id} product={p} index={i} priority={i < 4} />)}
          </div>
        )}
      </div>
    </div>
  );
}
