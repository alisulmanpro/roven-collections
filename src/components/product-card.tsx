import Link from "next/link";
import type { Product } from "@/lib/schemas";
import { formatPrice } from "@/lib/products";
import { ProductImage } from "./product-image";

export function ProductCard({ product, index = 0, priority = false }: { product: Product; index?: number; priority?: boolean }) {
  const href = `/products/${product.id}`;
  return (
    <article data-reveal style={{ "--d": `${(index % 4) * 0.06}s` } as React.CSSProperties} className="group flex flex-col">
      <Link href={href} aria-label={`${product.name}, ${formatPrice(product.price)}`} className="relative block h-[280px] overflow-hidden rounded-xl bg-card">
        {product.tag && <span className="absolute top-3 left-3 z-10 rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-gold">{product.tag}</span>}
        <ProductImage product={product} priority={priority} />
      </Link>
      <div className="flex flex-1 flex-col pt-3.5">
        <h3 className="text-base font-semibold"><Link href={href} className="transition-colors hover:text-goldd">{product.name}</Link></h3>
        <p className="text-[13px] text-mute">{product.kind}</p>
        <p className="mt-1 text-sm font-medium">{formatPrice(product.price)}</p>
        <Link href={href} className="mt-3 flex items-center justify-center rounded-lg border border-ink/80 py-2.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink hover:text-paper">Order now</Link>
      </div>
    </article>
  );
}
