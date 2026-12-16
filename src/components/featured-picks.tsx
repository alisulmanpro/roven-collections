import Link from "next/link";
import { ProductImage } from "./product-image";
import { SectionHeading } from "./section-heading";
import { formatPrice } from "@/lib/products";
import { getProducts } from "@/server/catalog";

export async function FeaturedList() {
  const [big, ...rest] = await getProducts();
  const small = rest.slice(0, 4);
  return (
    <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr] lg:grid-rows-2">
      <Link href={`/products/${big.id}`} data-reveal className="group flex min-h-[560px] flex-col overflow-hidden rounded-2xl bg-card sm:col-span-2 lg:col-span-1 lg:row-span-2">
        <div className="relative flex-1">
          <span className="absolute top-4 left-4 z-10 rounded-full bg-ink px-3 py-1 text-[11px] font-medium text-gold">Bestseller</span>
          <div className="absolute inset-0 flex items-center justify-center"><div className="h-[400px] w-[290px]"><ProductImage product={big} drawingWidth={290} priority sizes="40vw" /></div></div>
        </div>
        <div className="flex items-end justify-between gap-3 px-6 pb-6">
          <div><h3 className="font-serif text-3xl">{big.name}</h3><p className="mt-1 text-[15px] font-semibold">{formatPrice(big.price)}</p></div>
          <span className="rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-paper transition group-hover:bg-gold group-hover:text-ink">Order now</span>
        </div>
      </Link>
      {small.map((p, i) => (
        <Link key={p.id} href={`/products/${p.id}`} data-reveal style={{ "--d": `${i * 0.07}s` } as React.CSSProperties} className="group relative flex min-h-[270px] flex-col justify-end overflow-hidden rounded-2xl bg-card p-5">
          <div className="absolute -top-2 -right-5 h-[210px] w-[150px]"><ProductImage product={p} drawingWidth={150} /></div>
          <h3 className="relative font-serif text-2xl">{p.name}</h3>
          <p className="relative mt-0.5 text-sm text-mute">{formatPrice(p.price)}</p>
        </Link>
      ))}
    </div>
  );
}

export function FeaturedHeading() {
  return <SectionHeading first="Featured picks" />;
}
