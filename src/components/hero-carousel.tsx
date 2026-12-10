"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "./icons";
import { Watch } from "./watch";

const INTERVAL = 5500;

const slides = [
  { eyebrow: "The Roven GMT", title: "Wear the hour", em: "like it's yours", sub: "Our signature GMT with a gold sweep hand. Rs 3,599, delivered to your door.", cta: "Shop the GMT", href: "/products/roven-gmt", bg: "#e8cbb0", fg: "#1a1410", accent: "#8a6a2c", btnBg: "#0a0a0a", btnFg: "#f4f1ea", look: { accent: "#d9b36c", dial: "#141414", ink: "#f4f1ea" } },
  { eyebrow: "New arrivals", title: "Styles from", em: "Rs 2,399", sub: "Clean dials and comfortable straps with a finish that looks far more expensive than it is.", cta: "Shop all", href: "/products", bg: "#141414", fg: "#f4f1ea", accent: "#d9b36c", btnBg: "#d9b36c", btnFg: "#0a0a0a", look: { accent: "#f4f1ea", dial: "#141414", ink: "#d9b36c" } },
  { eyebrow: "Cash on delivery", title: "Order online,", em: "pay at your door", sub: "Place your order in a minute. We call or message you to confirm, then deliver anywhere in Pakistan.", cta: "Order now", href: "/products", bg: "#f1e6d2", fg: "#1a1410", accent: "#8a6a2c", btnBg: "#d9b36c", btnFg: "#0a0a0a", look: { accent: "#6b4a14", dial: "#f4f1ea", ink: "#1a1410" } },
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
    <section aria-roledescription="carousel" aria-label="Featured offers" className="mx-auto max-w-[1280px] px-4 pt-5 sm:px-10"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="relative h-[520px] overflow-hidden rounded-2xl bg-ink sm:h-[440px]">
        {slides.map((s, k) => (
          <div key={s.eyebrow} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${slides.length}`} aria-hidden={k !== i} inert={k !== i} className={`sl absolute inset-0 ${k === i ? "on" : ""}`} style={{ background: s.bg, color: s.fg }}>
            <div className="relative flex h-full flex-wrap items-center justify-between gap-5 px-7 sm:px-14">
              <div className="relative z-10 max-w-[620px] flex-[1_1_420px]">
                <div className="t t1 text-xs font-medium tracking-[.22em] uppercase" style={{ color: s.accent }}>{s.eyebrow}</div>
                {k === 0 ? (
                  <h1 className="t t2 mt-3 font-serif text-5xl leading-[1.05] sm:text-6xl">{s.title} <span className="italic" style={{ color: s.accent }}>{s.em}</span></h1>
                ) : (
                  <h2 className="t t2 mt-3 font-serif text-5xl leading-[1.05] sm:text-6xl">{s.title} <span className="italic" style={{ color: s.accent }}>{s.em}</span></h2>
                )}
                <p className="t t3 mt-4 max-w-[420px] text-[15px] leading-relaxed opacity-80">{s.sub}</p>
                <Link href={s.href} className="t t4 mt-7 inline-flex items-center gap-2.5 rounded-lg px-6 py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90" style={{ background: s.btnBg, color: s.btnFg }}>
                  {s.cta} <ArrowUpRight size={16} />
                </Link>
              </div>
              <div className="relative hidden h-full flex-[0_1_340px] items-center justify-center sm:flex">
                <div className="absolute h-[330px] w-[330px] rounded-full border opacity-30" style={{ borderColor: s.accent }} />
                <div className="sw relative"><div className="fl"><Watch look={s.look} label="Roven watch" className="block h-[330px] w-[236px]" /></div></div>
              </div>
            </div>
          </div>
        ))}

        <div className="absolute inset-x-0 bottom-5 z-10 flex items-center justify-between px-7 sm:px-14">
          <div className="flex items-center gap-2.5">
            {slides.map((s, k) => (
              <button key={s.eyebrow} type="button" onClick={() => go(k)} aria-label={`Go to slide ${k + 1}`} aria-current={k === i} className="flex h-5 w-12 cursor-pointer items-center">
                <span className="relative block h-[3px] w-full overflow-hidden rounded-full" style={{ background: dark ? "rgba(244,241,234,.25)" : "rgba(26,20,16,.18)" }}>
                  {k === i ? <span className="absolute inset-0 origin-left rounded-full bg-gold" style={{ animation: paused ? "none" : `fill ${INTERVAL}ms linear both`, transform: paused ? "scaleX(1)" : undefined }} /> : k < i ? <span className="absolute inset-0 rounded-full opacity-50" style={{ background: ctl }} /> : null}
                </span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {[{ l: "Previous slide", d: -1, Icon: ArrowLeft }, { l: "Next slide", d: 1, Icon: ArrowRight }].map(({ l, d, Icon }) => (
              <button key={l} type="button" onClick={() => go(i + d)} aria-label={l} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 hover:bg-ink hover:text-gold" style={{ borderColor: ctl, color: ctl }}>
                <Icon size={18} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
