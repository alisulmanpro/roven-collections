"use client";

import { useState } from "react";
import { filterProducts } from "@/lib/products";
import type { CatalogueFilter, Product } from "@/lib/schemas";
import { ProductCard } from "./product-card";

const filters: { value: CatalogueFilter; label: string }[] = [
  { value: "all", label: "ALL" },
  { value: "men", label: "MEN" },
  { value: "women", label: "WOMEN" },
  { value: "under-3000", label: "UNDER RS 3,000" },
];

export function Catalogue({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState<CatalogueFilter>("all");
  const visible = filterProducts(products, filter);

  return (
    <section id="catalogue" className="bg-cream text-ink">
      <div className="mx-auto max-w-[1360px] px-6 py-[120px] md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ink pb-7">
          <h2 className="rv m-0 leading-[.9] font-normal">
            <span className="block font-serif text-[clamp(40px,4.5vw,64px)] text-[#7a5a22] italic">The</span>
            <span className="block font-display text-[clamp(80px,10vw,150px)] font-extrabold tracking-[-.01em]">CATALOGUE</span>
          </h2>
          <div className="flex flex-col items-end gap-2.5 text-xs font-medium tracking-[.22em] text-[#4a463f]">
            <span>
              {String(products.length).padStart(2, "0")} PIECES · WINTER 2026
            </span>
            <div className="flex flex-wrap justify-end gap-5" role="group" aria-label="Filter watches">
              {filters.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  aria-pressed={filter === f.value}
                  className={`cursor-pointer border-b py-1 tracking-[.22em] transition-colors ${
                    filter === f.value ? "border-ink text-ink" : "border-transparent hover:text-ink"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {visible.length > 0 ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] border-l border-ink/[.18]">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="py-24 text-center font-serif text-3xl text-[#4a463f] italic">Nothing here yet. Try another filter.</p>
        )}
      </div>
    </section>
  );
}
