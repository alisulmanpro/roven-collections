import Link from "next/link";
import { ArrowUpRight } from "./icons";
import { HeroPicks, type Pick } from "./hero-picks";
import { HeroVideo } from "./hero-video";
import { formatPrice } from "@/lib/products";
import { splitTags } from "@/lib/tags";
import { percentOff } from "./product-card";
import { getProducts } from "@/server/catalog";

// "Top seller" and "Bestseller" mean the same thing, so either tag puts a watch in the card.
const TOP_SELLER_TAGS = new Set(["TOPSELLER", "BESTSELLER"]);
const isTopSeller = (tag?: string) => splitTags(tag).some((t) => TOP_SELLER_TAGS.has(t.replace(/[\s_-]/g, "").toUpperCase()));

/**
 * Top of the home page: a full-width video with the headline on it.
 * Everything that changes comes from the database: the "New" pill is the watch added last,
 * and the card shows the watches tagged TOPSELLER or BESTSELLER (the newest watch, labelled "New in", when none is tagged).
 */
export async function Hero() {
  const products = await getProducts();
  const newest = [...products].sort((a, b) => (parseInt(b.no, 10) || 0) - (parseInt(a.no, 10) || 0))[0];
  const tagged = products.filter((p) => isTopSeller(p.tag)).slice(0, 4);
  const shown = tagged.length ? tagged : newest ? [newest] : [];
  const label = tagged.length ? "TOP SELLER" : "NEW IN";
  const picks: Pick[] = shown.map((p) => {
    const off = percentOff(p);
    return { product: p, price: formatPrice(p.price), oldPrice: off > 0 ? formatPrice(p.oldPrice) : null, off, label };
  });

  return (
    <section aria-label="Welcome" className="relative isolate flex min-h-[600px] items-end overflow-hidden bg-[linear-gradient(160deg,#0a0a0a,#2a2a2a)] text-white md:min-h-[680px] lg:h-[78svh] lg:max-h-[820px]">
      <HeroVideo />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.82),rgba(0,0,0,.35)_55%,rgba(0,0,0,.45))]" />
      <div className="relative mx-auto flex w-full max-w-[1280px] flex-wrap items-end justify-between gap-8 px-6 pt-24 pb-10 sm:px-10 sm:pb-14">
        <div className="max-w-[640px] flex-[1_1_420px]">
          {newest && (
            <Link href={`/products/${newest.id}`} className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/35 bg-white/10 px-4 py-2 text-[11px] font-semibold tracking-[.24em] uppercase backdrop-blur transition hover:bg-white/20">
              <span className="truncate">New &middot; {newest.name}</span>
            </Link>
          )}
          <h1 className="mt-5 font-display text-[68px] leading-[.88] font-bold uppercase sm:text-[104px] lg:text-[118px]">Time,<br /><span className="font-serif text-[74px] font-normal text-white/80 normal-case italic sm:text-[116px] lg:text-[132px]">worn well.</span></h1>
          <p className="mt-5 max-w-[460px] text-base leading-[1.65] text-white/85 sm:text-lg">Clean dials and comfortable straps at honest prices. Order online, pay cash when your watch reaches your door.</p>
          <div className="mt-7 flex flex-wrap gap-3.5">
            <Link href="/products" className="inline-flex items-center gap-3.5 rounded-full bg-white px-8 py-[18px] text-[13px] font-bold tracking-[.22em] text-ink transition hover:-translate-y-0.5 hover:bg-[#e4e4e4]">SHOP WATCHES <ArrowUpRight size={16} /></Link>
          </div>
        </div>
        {picks.length > 0 && <HeroPicks picks={picks} />}
      </div>
    </section>
  );
}
