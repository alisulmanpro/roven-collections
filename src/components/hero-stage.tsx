"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Watch } from "./watch";
import { colourways } from "@/lib/products";

type Card = { name: string; href: string; price: string; oldPrice: string | null; off: number } | null;

/** The big watch card. Only the colour dots are client state, the name and prices arrive as props from the server. */
export function HeroStage({ card }: { card: Card }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((n) => (n + 1) % colourways.length), 4500);
    return () => clearTimeout(t);
  }, [i, paused]);

  const c = colourways[i]!;
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="relative h-[560px] w-full max-w-[520px] overflow-hidden rounded-[36px] transition-colors duration-700 sm:h-[620px]" style={{ background: c.stage }}>
      <div aria-hidden="true" className="absolute top-1/2 left-1/2 size-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/25" />
      <div aria-hidden="true" className="absolute top-1/2 left-1/2 size-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-ink/20 [animation:spin_90s_linear_infinite]" />
      <div className="fl absolute inset-x-0 top-11 flex -rotate-[10deg] justify-center"><Watch look={c.look} label="Roven watch" className="block h-[500px] w-[357px]" /></div>
      {card && card.off > 0 && (
        <div className="pop absolute top-6 right-6 flex size-[92px] flex-col items-center justify-center rounded-full bg-ink font-display leading-none font-bold text-white ring-2 ring-silver" aria-label={`${card.off} percent off`}>
          <span className="text-[34px]">{card.off}%</span><span className="text-[13px] tracking-[.2em]">OFF</span>
        </div>
      )}
      <div role="group" aria-label="Choose colour" className="absolute top-7 left-6 flex gap-2">
        {colourways.map((w, k) => (
          <button key={w.name} type="button" onClick={() => setI(k)} aria-label={w.name} aria-pressed={k === i} className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${k === i ? "w-[26px] bg-ink" : "w-2 bg-ink/30"}`} />
        ))}
      </div>
      {card && (
        <Link href={card.href} className="absolute inset-x-[22px] bottom-[22px] flex items-center justify-between gap-3.5 rounded-[20px] bg-white px-5 py-4 shadow-[0_12px_30px_-18px_rgba(0,0,0,.45)]">
          <div><div className="text-[10px] font-semibold tracking-[.24em] text-steel">ROVEN COLLECTION</div><div className="font-display text-[26px] leading-[1.1] font-bold tracking-[.06em]">{card.name}</div></div>
          <div className="text-right"><div className="font-display text-[26px] font-bold">{card.price}</div>{card.oldPrice && <div className="text-xs text-mute line-through">{card.oldPrice}</div>}</div>
        </Link>
      )}
    </div>
  );
}
