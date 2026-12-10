import Link from "next/link";
import { ArrowUpRight } from "./icons";
import { SectionHeading } from "./section-heading";
import { Watch } from "./watch";
import { categories } from "@/lib/products";

const styles = [
  { bg: "#e8cbb0", fg: "#1a1410", line: "rgba(26,20,16,.35)", look: { accent: "#1a1410", dial: "#f4f1ea", ink: "#1a1410" } },
  { bg: "#f4ead8", fg: "#1a1410", line: "rgba(26,20,16,.3)", look: { accent: "#d9b36c", dial: "#faf8f3", ink: "#1a1410" } },
  { bg: "#0a0a0a", fg: "#f4f1ea", line: "rgba(217,179,108,.6)", look: { accent: "#d9b36c", dial: "#141414", ink: "#f4f1ea" } },
  { bg: "#d9b36c", fg: "#0a0a0a", line: "rgba(10,10,10,.4)", look: { accent: "#0a0a0a", dial: "#f4f1ea", ink: "#0a0a0a" } },
];

export function CategoryGrid() {
  return (
    <section id="categories" aria-labelledby="cat-h" className="mx-auto max-w-[1280px] scroll-mt-6 px-6 pt-20 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div id="cat-h"><SectionHeading eyebrow="BROWSE" first="Shop by" accent="category" /></div>
        <Link href="/products" className="border border-ink px-6 py-3.5 text-xs font-bold tracking-[.22em] transition hover:-translate-y-0.5 hover:bg-ink hover:text-paper">VIEW ALL</Link>
      </div>
      <div className="mt-9 grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
        {categories.map((c, k) => {
          const st = styles[k % styles.length];
          return (
            <Link key={c.id} href={`/products?category=${c.id}`} data-reveal style={{ "--d": `${k * 0.08}s`, background: st.bg, color: st.fg } as React.CSSProperties} className="group relative block h-[380px] overflow-hidden">
              <div className="absolute top-5 left-6 font-display text-[96px] leading-none font-extrabold text-transparent" style={{ WebkitTextStroke: `1.5px ${st.line}` }} aria-hidden="true">0{k + 1}</div>
              <div className="absolute top-14 -right-8 -rotate-[14deg] transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-0">
                <Watch look={st.look} label="" className="block h-[294px] w-[210px]" />
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-6 py-5" style={{ background: `linear-gradient(to top, ${st.bg} 55%, transparent)` }}>
                <div>
                  <h3 className="font-display text-[30px] leading-tight font-bold tracking-[.06em] uppercase">{c.name}</h3>
                  <p className="mt-1 text-[13px] opacity-70">{c.note}</p>
                </div>
                <span className="flex h-[42px] w-[42px] items-center justify-center border transition-all duration-400 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:bg-ink group-hover:text-gold" style={{ borderColor: st.line }}><ArrowUpRight size={18} /></span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
