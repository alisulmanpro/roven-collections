import Link from "next/link";
import { SectionHeading } from "./section-heading";
import { Watch } from "./watch";
import { categories } from "@/lib/products";

const tiles = [
  { bg: "#d1d1d1", fg: "#151515", line: "rgba(21,21,21,.35)", look: { accent: "#151515", dial: "#f1f1f1", ink: "#151515" } },
  { bg: "#f1f1f1", fg: "#151515", line: "rgba(21,21,21,.3)", look: { accent: "#d1d1d1", dial: "#f8f8f8", ink: "#151515" } },
  { bg: "#0a0a0a", fg: "#f1f1f1", line: "rgba(209,209,209,.6)", look: { accent: "#d1d1d1", dial: "#141414", ink: "#f1f1f1" } },
  { bg: "#616161", fg: "#ffffff", line: "rgba(255,255,255,.4)", look: { accent: "#f1f1f1", dial: "#141414", ink: "#f1f1f1" } },
];

/** Three category tiles in a row you can swipe or scroll sideways. Each one opens the list for that category (/products?category=...). Unisex has no tile. */
const SHOWN = categories.filter((c) => c.id !== "unisex");

export function CategoryGrid() {
  return (
    <section id="categories" aria-label="Shop by category" className="mx-auto max-w-[1280px] scroll-mt-24 px-6 pt-24 sm:px-10">
      <SectionHeading eyebrow="Browse" first="Shop by" accent="category" />
      <div className="[scrollbar-width:thin] -mx-6 mt-9 flex snap-x snap-mandatory scroll-px-6 gap-5 overflow-x-auto scroll-smooth px-6 pb-2 sm:mx-0 sm:scroll-px-0 sm:px-0">
        {SHOWN.map((c, k) => {
          const t = tiles[categories.indexOf(c) % tiles.length]!;
          return (
            <Link key={c.id} href={`/products?category=${c.id}`} data-reveal style={{ "--d": `${k * 0.07}s`, background: t.bg, color: t.fg } as React.CSSProperties} className="group relative block h-[320px] w-[78%] flex-none snap-start overflow-hidden sm:w-[380px] rounded-[26px] border border-transparent transition-all duration-500 hover:-translate-y-1.5 hover:border-ink">
              <div className="absolute top-5 left-6 font-display text-[80px] leading-none font-extrabold text-transparent" style={{ WebkitTextStroke: `1.5px ${t.line}` }}>0{k + 1}</div>
              <div className="absolute -top-8 -right-3.5 rotate-[-14deg] transition-transform duration-700 group-hover:rotate-0 group-hover:scale-105">
                <Watch look={t.look} label="" className="block h-[210px] w-[150px]" />
              </div>
              <div className="absolute inset-x-0 bottom-0 px-6 pt-16 pb-5.5" style={{ background: `linear-gradient(to top, ${t.bg} 60%, transparent)` }}>
                <div className="font-display text-[28px] leading-tight font-bold tracking-[.06em] uppercase">{c.name}</div>
                <div className="mt-1 text-[13px] opacity-70">{c.note}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
