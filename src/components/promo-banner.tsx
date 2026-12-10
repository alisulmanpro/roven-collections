import Link from "next/link";
import { ArrowUpRight } from "./icons";
import { Watch } from "./watch";

export function PromoBanner() {
  return (
    <section aria-label="Cash on delivery" className="mx-auto mt-24 max-w-[1280px] px-6 sm:px-10">
      <div data-reveal className="flex flex-wrap overflow-hidden bg-ink text-cream">
        <div className="relative flex-[1_1_440px] px-8 py-16 sm:px-14 sm:py-[70px]">
          <div className="text-xs font-semibold tracking-[.3em] text-gold">CASH ON DELIVERY</div>
          <h2 className="mt-4 font-display text-6xl leading-[.92] font-bold uppercase sm:text-[80px]">Pay on <span className="font-serif font-normal normal-case italic text-gold">delivery</span></h2>
          <p className="mt-5 max-w-[400px] text-base leading-7 text-[#c9c4b8]">Pick your watch, send your details, and we call or message you to confirm. You pay only when it reaches your hands. Styles start at Rs 2,399.</p>
          <Link href="/products" className="mt-8 inline-flex items-center gap-3.5 bg-gold px-7 py-4 text-[13px] font-bold tracking-[.22em] text-ink transition-all duration-300 hover:-translate-y-0.5 hover:bg-cream">SHOP NOW <ArrowUpRight size={18} /></Link>
          <div className="ol2 pointer-events-none absolute -bottom-6 left-7 font-display text-[200px] leading-none font-extrabold" aria-hidden="true">COD</div>
        </div>
        <div className="relative flex min-h-[420px] flex-[1_1_380px] items-center justify-center overflow-hidden bg-gold">
          <div className="absolute h-[380px] w-[380px] rounded-full border border-ink opacity-25" />
          <div className="fl"><Watch look={{ accent: "#f4f1ea", dial: "#141414", ink: "#f4f1ea" }} label="Roven watch" className="block h-[364px] w-[260px] -rotate-12" /></div>
        </div>
      </div>
    </section>
  );
}
