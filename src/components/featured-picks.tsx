import Link from "next/link";
import { ProductImage } from "./product-image";
import { SectionHeading } from "./section-heading";
import { formatPrice, getProducts } from "@/lib/products";

const stage = ["#f4ead8", "#0a0a0a", "#e8cbb0", "#d9b36c"];

export async function FeaturedList() {
  const [big, ...rest] = await getProducts();
  const small = rest.slice(0, 4);
  return (
    <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr] lg:grid-rows-2">
      <Link href={`/products/${big.id}`} data-reveal className="group relative block min-h-[620px] overflow-hidden bg-skin sm:col-span-2 lg:col-span-1 lg:row-span-2">
        <span className="absolute top-5 left-5 z-10 bg-ink px-3 py-1.5 text-[11px] font-bold tracking-[.22em] text-gold">BESTSELLER</span>
        <div className="absolute inset-x-0 top-12 flex justify-center"><div className="h-[476px] w-[340px]"><ProductImage product={big} drawingWidth={340} priority sizes="40vw" /></div></div>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-paper px-6 py-5">
          <div>
            <h3 className="font-display text-4xl font-bold tracking-[.06em]">{big.name}</h3>
            <p className="mt-1.5 text-[15px] font-bold">{formatPrice(big.price)}</p>
          </div>
          <span className="bg-gold px-5 py-3.5 text-xs font-bold tracking-[.2em] text-ink transition group-hover:bg-ink group-hover:text-gold">ORDER NOW</span>
        </div>
      </Link>
      {small.map((p, i) => (
        <Link key={p.id} href={`/products/${p.id}`} data-reveal style={{ "--d": `${i * 0.08}s`, background: stage[i % 4] } as React.CSSProperties} className="group relative block min-h-[300px] overflow-hidden">
          <div className="absolute -top-2 -right-6 h-[238px] w-[170px]"><ProductImage product={p} drawingWidth={170} /></div>
          <div className="absolute top-5 left-5 font-display text-[13px] font-bold tracking-[.26em] text-goldd">{p.tag ?? `No. ${p.no}`}</div>
          <div className="absolute inset-x-0 bottom-0 bg-paper px-5 py-4">
            <h3 className="font-display text-2xl font-bold tracking-[.08em]">{p.name}</h3>
            <p className="mt-1 text-sm text-mute">{formatPrice(p.price)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function FeaturedHeading() {
  return <SectionHeading eyebrow="HAND-PICKED" first="Featured" accent="picks" />;
}
