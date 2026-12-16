import Link from "next/link";
import { ProductCard } from "./product-card";
import { queryProducts, type ProductQuery } from "@/server/catalog";

/** Async server component. Asks the backend for the watches and streams in behind a Suspense skeleton. */
export async function ProductGrid({ query, loadMoreHref }: { query: ProductQuery; loadMoreHref?: string }) {
  const { items, hasMore } = await queryProducts(query);
  if (items.length === 0) {
    return (
      <div className="rounded-[22px] border border-dashed border-[#d1d1d1] p-14 text-center text-mute">
        <p className="font-display text-3xl font-bold text-umber">No watch found</p>
        <p className="mt-1.5 text-sm">Try another word or price, or <Link className="underline" href="/products">see all watches</Link>.</p>
      </div>
    );
  }
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[22px]">
        {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} priority={i < 4} />)}
      </div>
      {hasMore && loadMoreHref && (
        <div className="mt-9 text-center">
          <Link href={loadMoreHref} scroll={false} className="inline-flex rounded-full border border-ink px-9 py-3.5 text-xs font-bold tracking-[.2em] transition hover:bg-ink hover:text-white">LOAD MORE</Link>
        </div>
      )}
    </>
  );
}
