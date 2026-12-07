import { formatPrice } from "@/lib/products";
import type { Product } from "@/lib/schemas";
import { productOrderLink } from "@/lib/whatsapp";
import { ArrowUpRight } from "./icons";
import { Watch } from "./watch";

export function ProductCard({ product }: { product: Product }) {
  const { look } = product;
  return (
    <article className="card rv flex flex-col gap-[18px] border-r border-b border-ink/[.18] px-6 pt-6 pb-7">
      <div className="flex justify-between text-[11px] font-medium tracking-[.24em] text-[#4a463f]">
        <span>No. {product.no}</span>
        <span className="text-[#7a5a22]">{product.tag}</span>
      </div>

      <div className="flex h-[280px] items-center justify-center">
        <Watch
          label={`${product.name} watch`}
          accent={look.accent}
          dial={look.dial}
          ink={look.ink}
          className="wsv h-[252px] w-[180px]"
          style={{ transform: `rotate(${look.rotate}deg)` }}
        />
      </div>

      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="font-display text-[28px] leading-none font-bold tracking-[.06em]">{product.name}</div>
          <div className="mt-1 font-serif text-lg text-[#4a463f] italic">{product.kind}</div>
        </div>
        <div className="text-right font-display">
          <div className="text-[26px] leading-none font-bold">{formatPrice(product.price)}</div>
          {product.wasPrice !== null && (
            <div className="text-base text-[#6b665c] line-through">{formatPrice(product.wasPrice)}</div>
          )}
        </div>
      </div>

      <a
        href={productOrderLink(product)}
        className="cta flex items-center justify-between border-t border-ink pt-3.5 text-xs font-semibold tracking-[.2em]"
      >
        ORDER ON WHATSAPP <ArrowUpRight size={16} />
      </a>
    </article>
  );
}
