import Link from "next/link";
import { Pagination } from "./pagination";
import { ProductCard } from "./product-card";
import { queryProducts, type ProductQuery } from "@/server/catalog";

export const PAGE_SIZE = 10;

/**
 * Async server component. Asks the backend for one page of watches (10 at a time) and streams in behind a Suspense skeleton.
 * Two watches in a row on a phone, four on a big screen. Page numbers appear once there are more than 10 watches.
 */
export async function ProductGrid({ query, page = 1, pageHref }: { query: Omit<ProductQuery, "limit" | "offset">; page?: number; pageHref?: (page: number) => string }) {
  const { items, total } = await queryProducts({ ...query, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE });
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
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} priority={i < 4} />)}
      </div>
      {pageHref && <Pagination page={page} pages={Math.ceil(total / PAGE_SIZE)} href={pageHref} />}
    </>
  );
}
