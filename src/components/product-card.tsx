import Link from "next/link";
import type { Product } from "@/lib/schemas";
import { formatPrice } from "@/lib/products";
import { ProductImage } from "./product-image";

const stage = ["#f4ead8", "#e8cbb0", "#ece6d8", "#0a0a0a"];

export function ProductCard({ product, index = 0, priority = false }: { product: Product; index?: number; priority?: boolean }) {
  const href = `/products/${product.id}`;
  return (
    <article data-reveal style={{ "--d": `${(index % 4) * 0.07}s` } as React.CSSProperties} className="group flex flex-col border border-line bg-white">
      <Link href={href} aria-label={`${product.name}, ${formatPrice(product.price)}`} className="relative block h-[280px] overflow-hidden" style={{ background: stage[index % stage.length] }}>
        {product.tag && <span className={`absolute top-3.5 left-3.5 z-10 px-2.5 py-1.5 text-[10px] font-bold tracking-[.2em] ${product.tag === "BESTSELLER" ? "bg-ink text-gold" : "bg-gold text-ink"}`}>{product.tag}</span>}
        <ProductImage product={product} priority={priority} />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-5 pt-4 pb-5">
        <h3 className="font-display text-2xl font-bold tracking-[.08em]"><Link href={href}>{product.name}</Link></h3>
        <p className="text-sm text-mute">{product.kind}</p>
        <p className="text-sm font-semibold">{formatPrice(product.price)}</p>
        <Link href={href} className="mt-3.5 flex items-center justify-center border border-ink py-3 text-xs font-bold tracking-[.2em] transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink hover:text-paper">ORDER NOW</Link>
      </div>
    </article>
  );
}
