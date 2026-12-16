import Link from "next/link";
import { CashIcon, ReturnIcon, TruckIcon, ArrowUpRight } from "./icons";
import { HeroStage } from "./hero-stage";
import { formatPrice } from "@/lib/products";
import { percentOff } from "./product-card";
import { getProducts } from "@/server/catalog";

/** Top of the home page. The featured watch (name and prices) comes from the database. */
export async function Hero() {
  const featured = (await getProducts())[0];
  return (
    <section aria-label="Welcome" className="mx-auto max-w-[1280px] px-6 pt-14 pb-2 sm:px-10">
      <div className="flex flex-wrap items-center gap-10">
        <div className="flex-[1_1_480px]">
          {featured && <div className="inline-flex items-center gap-2.5 rounded-full border border-[#d1d1d1] bg-white px-4 py-2 text-[11px] font-semibold tracking-[.24em] text-steel uppercase">New &middot; {featured.name}</div>}
          <h1 className="mt-6 font-display text-[88px] leading-[.86] font-bold uppercase sm:text-[118px]">Time,<br /><span className="font-serif text-[96px] font-normal text-steel normal-case italic sm:text-[132px]">worn well.</span></h1>
          <p className="mt-6 max-w-[460px] text-lg leading-[1.65] text-graphite">Clean dials and comfortable straps at honest prices. Order online, pay cash when your watch reaches your door.</p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link href="/products" className="inline-flex items-center gap-3.5 rounded-full bg-ink px-8 py-[18px] text-[13px] font-bold tracking-[.22em] text-white transition hover:-translate-y-0.5 hover:bg-graphite">SHOP WATCHES <ArrowUpRight size={16} /></Link>
            {featured && <Link href={`/products/${featured.id}`} className="inline-flex items-center rounded-full border border-ink px-7 py-[17px] text-[13px] font-bold tracking-[.22em] transition hover:-translate-y-0.5 hover:bg-ink hover:text-white">{featured.name}</Link>}
          </div>
          <ul className="mt-10 flex flex-wrap gap-7 text-[13px] text-graphite">
            <li className="inline-flex items-center gap-2.5"><span className="text-steel"><CashIcon size={22} /></span>Cash on delivery</li>
            <li className="inline-flex items-center gap-2.5"><span className="text-steel"><TruckIcon size={22} /></span>All Pakistan</li>
            <li className="inline-flex items-center gap-2.5"><span className="text-steel"><ReturnIcon size={22} /></span>Easy returns</li>
          </ul>
        </div>
        <div className="flex flex-[1_1_440px] justify-center">
          <HeroStage
            card={featured ? { name: featured.name, href: `/products/${featured.id}`, price: formatPrice(featured.price), oldPrice: percentOff(featured) > 0 ? formatPrice(featured.oldPrice) : null, off: percentOff(featured) } : null}
          />
        </div>
      </div>
    </section>
  );
}
