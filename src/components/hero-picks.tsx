"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductImage } from "./product-image";
import type { ProductSummary } from "@/server/catalog";

export type Pick = { product: ProductSummary; price: string; oldPrice: string | null; off: number; label: string };

/** The top selling watch card (or the newest watch). With more than one top seller it changes every few seconds. */
export function HeroPicks({ picks }: { picks: Pick[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const many = picks.length > 1;

  useEffect(() => {
    if (!many || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((n) => (n + 1) % picks.length), 5000);
    return () => clearTimeout(t);
  }, [i, paused, many, picks.length]);

  const p = picks[Math.min(i, picks.length - 1)];
  if (!p) return null;
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="w-full max-w-[360px] rounded-xl border border-white/20 bg-black/35 p-3 backdrop-blur-md">
      <Link key={p.product.id} href={`/products/${p.product.id}`} className={`group flex items-center gap-4 rounded-lg bg-white p-3 text-ink transition hover:-translate-y-0.5 ${many ? "fade-in" : ""}`}>
        <div className="relative size-[88px] flex-none overflow-hidden rounded-md bg-card">
          <ProductImage product={p.product} drawingWidth={60} sizes="88px" />
          {p.off > 0 && <span className="absolute top-1 left-1 rounded-full bg-ink px-1.5 py-0.5 font-display text-[11px] leading-none font-bold text-white">{p.off}% OFF</span>}
        </div>
        <div className="min-w-0">
          <div className="text-[10px] font-semibold tracking-[.24em] text-steel">{p.label}</div>
          <div className="truncate font-display text-2xl leading-tight font-bold tracking-[.05em]">{p.product.name}</div>
          <div className="flex items-baseline gap-2"><span className="font-display text-xl font-bold">{p.price}</span>{p.oldPrice && <s className="text-xs text-mute">{p.oldPrice}</s>}</div>
        </div>
      </Link>
      {many && (
        <div role="group" aria-label="Choose watch" className="mt-2.5 flex justify-center gap-1.5">
          {picks.map((x, k) => (
            <button key={x.product.id} type="button" onClick={() => setI(k)} aria-label={x.product.name} aria-pressed={k === i} className={`h-1.5 cursor-pointer rounded-full transition-all ${k === i ? "w-6 bg-white" : "w-1.5 bg-white/50"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
