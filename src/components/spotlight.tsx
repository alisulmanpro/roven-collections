import { featuredProduct, formatPrice } from "@/lib/products";
import { productOrderLink } from "@/lib/whatsapp";
import { ArrowUpRight } from "./icons";
import { Watch } from "./watch";

function Callout({ label, side, className }: { label: string; side: "left" | "right"; className: string }) {
  const dot = <span className="block h-[9px] w-[9px] flex-none rounded-full bg-gold" />;
  const line = <span className="block h-px w-[120px] flex-none bg-gold" />;
  const text = <span className="font-serif text-2xl whitespace-nowrap text-cream italic">{label}</span>;
  return (
    <div className={`absolute flex items-center ${className}`}>
      {side === "right" ? (
        <>
          {text}
          {line}
          {dot}
        </>
      ) : (
        <>
          {dot}
          {line}
          {text}
        </>
      )}
    </div>
  );
}

export function Spotlight() {
  const p = featuredProduct;
  return (
    <section id="spotlight" className="relative overflow-hidden border-b border-cream/10">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-14 px-6 py-[120px] md:px-10">
        {/* stage */}
        <div className="rv relative flex min-h-[720px] min-w-0 flex-[1_1_560px] items-center justify-center">
          <div className="ring absolute h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,#d9b36c_0%,#b8913f_100%)] opacity-95" />
          <div className="ring2 absolute h-[640px] w-[640px] rounded-full border-2 border-dashed border-gold/50" />
          <Watch
            label="Roven GMT watch"
            accent="#b8913f"
            dial="#0c0c0c"
            ink="#f4f1ea"
            className="hw2 relative h-[588px] w-[420px]"
            style={{ transform: "rotate(-8deg)" }}
          />
          <Callout label="Two-tone bezel" side="right" className="top-[16%] left-0" />
          <Callout label="GMT hand" side="left" className="top-[46%] right-0" />
          <Callout label="Black dial" side="right" className="bottom-[16%] left-0" />
        </div>

        {/* copy */}
        <div className="rv flex min-w-0 flex-[1_1_440px] flex-col gap-7">
          <div className="text-[11px] font-medium tracking-[.3em] text-mute">SPOTLIGHT &nbsp;·&nbsp; BESTSELLER</div>
          <h2 className="m-0 leading-[.86] font-normal">
            <span className="block font-serif text-[clamp(44px,5vw,72px)] leading-none text-gold italic">The one</span>
            <span className="block font-display text-[clamp(90px,11vw,170px)] font-extrabold tracking-[-.01em]">GMT</span>
          </h2>
          <p className="m-0 max-w-[380px] text-base leading-[1.7] text-soft">
            Our most asked-for piece. A bold two-tone bezel, a deep black dial and a hand that keeps a second time zone.
          </p>
          <div className="flex flex-wrap items-baseline gap-[18px] font-display">
            <span className="text-[clamp(64px,7vw,104px)] leading-none font-extrabold">{formatPrice(p.price)}</span>
            <span className="text-3xl font-medium text-mute line-through">{formatPrice(p.wasPrice)}</span>
          </div>
          <div className="inline-flex self-start border border-gold px-3.5 py-2 text-[11px] font-semibold tracking-[.24em] text-gold">
            12.12 PRICE · 20% OFF
          </div>
          <a
            href={productOrderLink(p)}
            className="btn btn-gold flex items-center gap-[18px] self-start bg-gold px-[26px] py-5 font-display text-xl font-bold tracking-[.16em] text-ink"
          >
            ORDER THE GMT <ArrowUpRight />
          </a>
        </div>
      </div>
    </section>
  );
}
