"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const MIN = 1000;
const MAX = 10000;

/** Max price slider. It only changes the URL (?maxPrice=), the server page then loads the new list. */
export function PriceFilter({ value, category, q, sort }: { value: number | null; category?: string; q?: string; sort?: string }) {
  const router = useRouter();
  const [v, setV] = useState(value ?? MAX);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function urlFor(max: number | null) {
    const p = new URLSearchParams();
    if (category) p.set("category", category);
    if (q) p.set("q", q);
    if (sort && sort !== "no") p.set("sort", sort);
    if (max) p.set("maxPrice", String(max));
    const qs = p.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  function change(n: number) {
    setV(n);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => router.replace(urlFor(n >= MAX ? null : n), { scroll: false }), 350);
  }

  return (
    <label className="block min-w-[220px]">
      <span className="flex justify-between text-xs font-semibold tracking-[.1em]"><span>MAX PRICE</span><span>{v >= MAX ? "Any price" : `Rs ${v.toLocaleString("en-PK")}`}</span></span>
      <input type="range" min={MIN} max={MAX} step={500} value={v} onChange={(e) => change(Number(e.target.value))} aria-label="Maximum price" className="mt-2 w-full accent-ink" />
    </label>
  );
}
