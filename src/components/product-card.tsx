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
    <article data-reveal style={{ "--d": `${(index % 4) * 0.06}s` } as React.CSSProperties} className="group flex flex-col overflow-hidden rounded-[22px] border border-line bg-white transition-all duration-500 hover:-translate-y-1.5 hover:border-ink hover:shadow-[0_22px_40px_-26px_rgba(0,0,0,.5)]">
      <Link href={href} aria-label={`${product.name}, ${formatPrice(product.price)}`} className="relative block h-[290px] overflow-hidden bg-card">
        <div className="absolute top-3.5 left-3.5 z-10 flex max-w-[60%] flex-wrap gap-1.5">
          {splitTags(product.tag).map((t) => <span key={t} className="rounded-full bg-ink px-3 py-1.5 text-[10px] font-bold tracking-[.2em] text-white uppercase">{t}</span>)}
        </div>
        {off > 0 && (
          <span className="absolute top-3.5 right-3.5 z-10 flex size-[54px] flex-col items-center justify-center rounded-full bg-ink font-display leading-none font-bold text-white ring-[1.5px] ring-silver" aria-label={`${off} percent off`}>
            <span className="text-[22px]">{off}%</span><span className="text-[10px] tracking-[.2em]">OFF</span>
          </span>
        )}
        <ProductImage product={product} priority={priority} drawingWidth={170} />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-5 pt-4.5 pb-5">
        <div className="text-[10px] font-semibold tracking-[.24em] text-steel uppercase">Roven Collection &middot; No. {product.no}</div>
        <h3 className="font-display text-[26px] leading-[1.1] font-bold tracking-[.08em]"><Link href={href}>{product.name}</Link></h3>
        <p className="flex items-baseline gap-2.5">
          <span className="font-display text-2xl font-bold">{formatPrice(product.price)}</span>
          {off > 0 && product.oldPrice && <s className="text-[13px] text-mute">{formatPrice(product.oldPrice)}</s>}
        </p>
        <p className="flex items-center gap-2 text-xs text-graphite"><span className={`size-2 rounded-full ${product.inStock ? "bg-ink" : "bg-silver"}`} />{product.inStock ? "In stock" : "Out of stock"}</p>
        <Link href={href} className="mt-3 flex items-center justify-center rounded-xl bg-ink py-3.5 text-xs font-bold tracking-[.22em] text-white transition hover:-translate-y-0.5 hover:bg-graphite">BUY NOW</Link>
      </div>
    </article>
  );
}
