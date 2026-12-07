import { featuredProduct, formatPrice } from "@/lib/products";
import { generalOrderLink } from "@/lib/whatsapp";
import { ArrowUpRight } from "./icons";
import { Watch } from "./watch";

export function Hero() {
  return (
    <section id="top" className="relative border-t border-cream/10">
      <div className="relative mx-auto flex max-w-[1360px] flex-wrap px-6 md:px-10">
        {/* copy */}
        <div className="relative z-[2] flex min-w-0 flex-[1_1_560px] flex-col justify-between gap-14 pt-20 pb-16">
          <div className="ld d1 text-[11px] font-medium tracking-[.3em] text-mute">NEW ARRIVALS &nbsp;·&nbsp; WINTER 2026</div>

          <h1 className="m-0 leading-[.86] font-normal">
            <span className="ld d2 block font-serif text-[clamp(48px,6vw,92px)] leading-none text-gold italic">Wear the</span>
            <span className="ld d3 block font-display text-[clamp(120px,17vw,250px)] font-extrabold tracking-[-.02em]">HOUR</span>
            <span className="ld d4 block font-display text-[clamp(56px,7vw,104px)] font-light tracking-[.02em]">
              LIKE IT&apos;S <span className="ol font-extrabold">YOURS.</span>
            </span>
          </h1>

          <div className="ld d5 flex flex-wrap items-end gap-10">
            <p className="m-0 max-w-[340px] text-[15px] leading-[1.7] text-soft">
              A small, handpicked collection of watches with a big presence. Delivered to your door anywhere in Pakistan, paid for when it arrives.
            </p>
            <a
              href={generalOrderLink}
              className="btn btn-gold flex items-center gap-[18px] bg-gold px-[26px] py-5 font-display text-xl font-bold tracking-[.16em] text-ink"
            >
              ORDER ON WHATSAPP <ArrowUpRight />
            </a>
          </div>
        </div>

        {/* watch stage */}
        <div className="relative min-h-[760px] min-w-0 flex-[1_1_520px] border-l border-cream/10">
          <div className="ol2 big01 absolute -right-5 top-5 font-display text-[300px] leading-[.8] font-extrabold" aria-hidden="true">01</div>
          <div className="ring absolute top-1/2 left-1/2 -mt-[300px] -ml-[300px] h-[600px] w-[600px] rounded-full border border-gold/25" />
          <div className="ring2 absolute top-1/2 left-1/2 -mt-[300px] -ml-[300px] h-[600px] w-[600px] rounded-full border-[10px] border-dotted border-cream/15" />
          <Watch
            label="Roven GMT watch"
            accent="#d9b36c"
            dial="#0c0c0c"
            ink="#f4f1ea"
            className="hw absolute top-1/2 left-1/2 -mt-[336px] -ml-[240px] h-[672px] w-[480px]"
            style={{ transform: "rotate(-12deg)" }}
          />
          <div className="absolute bottom-12 left-8 flex flex-col gap-1.5">
            <span className="text-[11px] font-medium tracking-[.3em] text-mute">{featuredProduct.name}</span>
            <span className="font-display text-[44px] leading-none font-bold">
              {formatPrice(featuredProduct.price)}{" "}
              <span className="text-[22px] font-medium text-mute line-through">{formatPrice(featuredProduct.wasPrice)}</span>
            </span>
          </div>
          <div className="absolute right-8 bottom-12 text-right font-serif text-[22px] leading-[1.2] text-gold italic">
            Two-tone bezel,
            <br />
            black dial.
          </div>
        </div>
      </div>
    </section>
  );
}
