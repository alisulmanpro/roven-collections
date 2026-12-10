import Link from "next/link";
import { SectionHeading } from "./section-heading";
import { Watch } from "./watch";
import { categories } from "@/lib/products";

const looks = [
  { accent: "#1a1410", dial: "#f4f1ea", ink: "#1a1410" },
  { accent: "#d9b36c", dial: "#faf8f3", ink: "#1a1410" },
  { accent: "#d9b36c", dial: "#141414", ink: "#f4f1ea" },
  { accent: "#6b4a14", dial: "#f4f1ea", ink: "#1a1410" },
];

export function CategoryGrid() {
  return (
    <section id="categories" aria-label="Shop by category" className="mx-auto max-w-[1280px] scroll-mt-20 px-6 pt-20 sm:px-10">
      <SectionHeading first="Shop by category" />
      <div className="mt-9 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        {categories.map((c, k) => (
          <Link key={c.id} href={`/products?category=${c.id}`} data-reveal style={{ "--d": `${k * 0.07}s` } as React.CSSProperties} className="group block">
            <div className="flex h-[260px] items-center justify-center overflow-hidden rounded-2xl bg-card">
              <div className="-rotate-[10deg] transition-transform duration-700 ease-out group-hover:rotate-0 group-hover:scale-110">
                <Watch look={looks[k % looks.length]} label="" className="block h-[210px] w-[150px]" />
              </div>
            </div>
            <h3 className="mt-3.5 text-center text-base font-semibold transition-colors group-hover:text-goldd">{c.name}</h3>
            <p className="text-center text-[13px] text-mute">{c.note}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
