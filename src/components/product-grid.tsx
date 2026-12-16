import Link from "next/link";
import { ProductCard } from "./product-card";
import { filterProducts } from "@/lib/products";
import { getProducts } from "@/server/catalog";
import type { Category } from "@/lib/schemas";

/** Async server component: streams in behind a Suspense skeleton once data comes from the backend. */
export async function ProductGrid({ category, q, limit }: { category?: Category; q?: string; limit?: number }) {
  const all = await getProducts();
  const list = filterProducts(all, { category, q }).slice(0, limit);
  if (list.length === 0) {
    return <p className="border border-line bg-white p-10 text-center text-mute">No watches match your search. Try a different word or <Link className="underline" href="/products">see all products</Link>.</p>;
  }
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-x-5 gap-y-6">
      {list.map((p, i) => <ProductCard key={p.id} product={p} index={i} priority={i < 4} />)}
    </div>
  );
}
