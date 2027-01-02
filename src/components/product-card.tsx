import Link from "next/link";
import { formatPrice } from "@/lib/products";
import { splitTags } from "@/lib/tags";
import type { ProductSummary } from "@/server/catalog";
import { ProductImage } from "./product-image";

/** Percent off, or 0 when there is no old price. */
export const percentOff = (p: Pick<ProductSummary, "price" | "oldPrice">) =>
  p.price !== null && p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

/** One watch in a grid. Everything shown here comes from the database (name, price, old price, tag, stock, photo). */
export function ProductCard({ product, index = 0, priority = false }: { product: ProductSummary; index?: number; priority?: boolean }) {
  const href = `/products/${product.id}`;
  const off = percentOff(product);
  return (
    <article data-reveal style={{ "--d": `${(index % 4) * 0.06}s` } as React.CSSProperties} className="group flex flex-col overflow-hidden rounded-lg border border-line bg-white transition-all duration-500 hover:-translate-y-1.5 hover:border-ink hover:shadow-[0_22px_40px_-26px_rgba(0,0,0,.5)]">
      <Link href={href} aria-label={`${product.name}, ${formatPrice(product.price)}`} className="relative block h-[190px] overflow-hidden bg-card sm:h-[290px]">
        <div className="absolute top-2.5 left-2.5 z-10 flex max-w-[60%] flex-wrap gap-1 sm:top-3.5 sm:left-3.5 sm:gap-1.5">
          {splitTags(product.tag).map((t) => <span key={t} className="rounded-full bg-ink px-2 py-1 text-[9px] font-bold tracking-[.14em] text-white uppercase sm:px-3 sm:py-1.5 sm:text-[10px] sm:tracking-[.2em]">{t}</span>)}
        </div>
        {off > 0 && (
          <span className="absolute top-2.5 right-2.5 z-10 flex size-[42px] sm:top-3.5 sm:right-3.5 sm:size-[54px] flex-col items-center justify-center rounded-full bg-ink font-display leading-none font-bold text-white ring-[1.5px] ring-silver" role="img" aria-label={`${off} percent off`}>
            <span aria-hidden="true" className="text-[16px] sm:text-[22px]">{off}%</span><span aria-hidden="true" className="text-[8px] tracking-[.2em] sm:text-[10px]">OFF</span>
          </span>
        )}
        <ProductImage product={product} priority={priority} drawingWidth={170} />
      </Link>
      <div className="flex flex-1 flex-col gap-1 px-3.5 pt-3.5 pb-3.5 sm:gap-1.5 sm:px-5 sm:pt-4.5 sm:pb-5">
        <div className="hidden text-[10px] font-semibold tracking-[.24em] text-steel uppercase sm:block">Roven Collection &middot; No. {product.no}</div>
        <h3 className="min-h-[2.35em] line-clamp-2 font-display text-base leading-[1.18] font-bold tracking-[.045em] sm:text-[26px] sm:tracking-[.08em]"><Link href={href}>{product.name}</Link></h3>
        <p className="flex min-h-7 flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-display text-lg font-bold sm:text-2xl">{formatPrice(product.price)}</span>
          {off > 0 && product.oldPrice && <s className="text-[13px] text-mute">{formatPrice(product.oldPrice)}</s>}
        </p>
        <p className="flex min-h-5 items-center gap-2 text-xs text-graphite"><span className={`size-2 rounded-full ${product.inStock ? "bg-ink" : "bg-silver"}`} />{product.inStock ? "In stock" : "Out of stock"}</p>
        <Link href={href} className="mt-auto flex min-h-12 w-full items-center justify-center rounded-md bg-ink px-3 py-3.5 text-xs font-bold tracking-[.16em] text-white transition hover:-translate-y-0.5 hover:bg-graphite sm:mt-3 sm:min-h-[54px] sm:text-sm sm:tracking-[.2em]">BUY NOW</Link>
      </div>
    </article>
  );
}
