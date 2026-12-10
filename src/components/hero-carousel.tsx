"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Star } from "./icons";
import { Watch } from "./watch";

const INTERVAL = 5500;

const slides = [
  { eyebrow: "THE ROVEN GMT", l1: "Wear the hour", l2: "like it's yours", sub: "Our signature GMT with a gold sweep hand. Rs 3,599, delivered to your door.", cta: "SHOP THE GMT", href: "/products/roven-gmt", badge: "Rs 3,599", bg: "#e8cbb0", fg: "#1a1410", accent: "#8a6a2c", btnBg: "#0a0a0a", btnFg: "#e8cbb0", look: { accent: "#d9b36c", dial: "#141414", ink: "#f4f1ea" } },
  { eyebrow: "NEW ARRIVALS", l1: "Styles from", l2: "Rs 2,399", sub: "Clean dials, comfortable straps and a finish that looks far more expensive than it is.", cta: "SHOP ALL", href: "/products", badge: "FROM Rs 2,399", bg: "#0a0a0a", fg: "#f4f1ea", accent: "#d9b36c", btnBg: "#d9b36c", btnFg: "#0a0a0a", look: { accent: "#f4f1ea", dial: "#141414", ink: "#d9b36c" } },
  { eyebrow: "CASH ON DELIVERY", l1: "Order online", l2: "pay at your door", sub: "Place your order in a minute. We call or message you to confirm, then deliver anywhere in Pakistan.", cta: "ORDER NOW", href: "/products", badge: "COD ALL PAKISTAN", bg: "#f4ead8", fg: "#1a1410", accent: "#8a6a2c", btnBg: "#d9b36c", btnFg: "#0a0a0a", look: { accent: "#6b4a14", dial: "#f4f1ea", ink: "#1a1410" } },
] as const;

export function HeroCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((n: number) => setI((n + slides.length) % slides.length), []);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go(i + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [i, paused, go]);

  const dark = i === 1;
  const ctl = dark ? "#f4f1ea" : "#1a1410";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="relative h-[640px] bg-ink sm:h-[580px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((s, k) => (
        <div key={s.eyebrow} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${slides.length}`} aria-hidden={k !== i} inert={k !== i} className={`sl absolute inset-0 ${k === i ? "on" : ""}`} style={{ background: s.bg, color: s.fg }}>
          <div className="relative mx-auto flex h-full max-w-[1280px] flex-wrap items-center justify-between gap-5 px-6 sm:px-10">
            <div className="relative z-10 flex-[1_1_460px]">
              <div className="t t1 flex items-center gap-3 text-xs font-semibold tracking-[.3em]" style={{ color: s.accent }}><Star size={12} />{s.eyebrow}</div>
              {k === 0 ? (
                <h1 className="t t2 mt-5 font-display text-[56px] leading-[.9] font-bold uppercase sm:text-[92px]">{s.l1}<br /><span className="font-serif text-[64px] font-normal normal-case italic sm:text-[104px]" style={{ color: s.accent }}>{s.l2}</span></h1>
              ) : (
                <h2 className="t t2 mt-5 font-display text-[56px] leading-[.9] font-bold uppercase sm:text-[92px]">{s.l1}<br /><span className="font-serif text-[64px] font-normal normal-case italic sm:text-[104px]" style={{ color: s.accent }}>{s.l2}</span></h2>
              )}
              <p className="t t3 mt-6 max-w-[440px] text-base leading-relaxed opacity-85 sm:text-[17px]">{s.sub}</p>
              <Link href={s.href} className="t t4 mt-8 inline-flex items-center gap-3.5 px-7 py-4 text-[13px] font-bold tracking-[.22em] transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90" style={{ background: s.btnBg, color: s.btnFg }}>
                {s.cta} <ArrowUpRight size={18} />
              </Link>
            </div>
            <div className="relative hidden h-full flex-[0_1_400px] items-center justify-center sm:flex">
              <div className="absolute h-[420px] w-[420px] rounded-full border opacity-35" style={{ borderColor: s.accent }} />
              <div className="spin-slow absolute h-[520px] w-[520px] rounded-full border border-dashed opacity-20" style={{ borderColor: s.accent }} />
              <div className="sw relative"><div className="fl"><Watch look={s.look} label="Roven watch" className="block h-[420px] w-[300px]" /></div></div>
              <div className="absolute right-0 bottom-24 px-4 py-2.5 font-display text-lg font-bold tracking-[.14em] text-ink" style={{ background: s.accent }}>{s.badge}</div>
            </div>
          </div>
        </div>
      ))}

      <div className="absolute inset-x-0 bottom-7 z-10">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 sm:px-10">
          <div className="flex items-center gap-3">
            {slides.map((s, k) => (
              <button key={s.eyebrow} type="button" onClick={() => go(k)} aria-label={`Go to slide ${k + 1}`} aria-current={k === i} className="flex h-5 w-16 cursor-pointer items-center">
                <span className="relative block h-[3px] w-full overflow-hidden" style={{ background: dark ? "rgba(244,241,234,.25)" : "rgba(26,20,16,.2)" }}>
                  {k === i ? <span className="absolute inset-0 origin-left bg-gold" style={{ animation: paused ? "none" : `fill ${INTERVAL}ms linear both`, transform: paused ? "scaleX(1)" : undefined }} /> : k < i ? <span className="absolute inset-0 opacity-60" style={{ background: ctl }} /> : null}
                </span>
              </button>
            ))}
            <span className="ml-2.5 font-display text-[15px] font-semibold tracking-[.2em]" style={{ color: ctl }} aria-live="polite">0{i + 1} / 0{slides.length}</span>
          </div>
          <div className="flex gap-2.5">
            {[{ l: "Previous slide", d: -1, Icon: ArrowLeft }, { l: "Next slide", d: 1, Icon: ArrowRight }].map(({ l, d, Icon }) => (
              <button key={l} type="button" onClick={() => go(i + d)} aria-label={l} className="flex h-[46px] w-[46px] cursor-pointer items-center justify-center border transition-all duration-300 hover:border-ink hover:bg-ink hover:text-gold" style={{ borderColor: ctl, color: ctl }}>
                <Icon size={20} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
