import Link from "next/link";
import { ArrowUpRight } from "./icons";
import { Watch } from "./watch";

export function PromoBanner() {
  return (
    <section aria-label="Cash on delivery" className="mx-auto mt-24 max-w-[1280px] px-4 sm:px-10">
      <div data-reveal className="flex flex-wrap overflow-hidden rounded-2xl bg-ink text-cream">
        <div className="flex flex-[1_1_420px] flex-col justify-center px-8 py-14 sm:px-14">
          <div className="text-xs font-medium tracking-[.22em] text-gold uppercase">Cash on delivery</div>
          <h2 className="mt-3 font-serif text-5xl leading-[1.05] sm:text-6xl">Pay when it <span className="italic text-gold">arrives</span></h2>
          <p className="mt-4 max-w-[400px] text-[15px] leading-7 text-[#c9c4b8]">Pick your watch and send your details. We call or message you to confirm, and you pay only when it reaches your hands. Styles start at Rs 2,399.</p>
          <Link href="/products" className="mt-7 inline-flex w-fit items-center gap-2.5 rounded-lg bg-gold px-6 py-3.5 text-sm font-semibold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:bg-cream">Explore <ArrowUpRight size={16} /></Link>
        </div>
        <div className="relative flex min-h-[340px] flex-[1_1_360px] items-center justify-center overflow-hidden bg-gold">
          <div className="absolute h-[320px] w-[320px] rounded-full border border-ink opacity-20" />
          <div className="fl"><Watch look={{ accent: "#f4f1ea", dial: "#141414", ink: "#f4f1ea" }} label="Roven watch" className="block h-[300px] w-[214px] -rotate-12" /></div>
        </div>
      </div>
    </section>
  );
}
