"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "./icons";

type Img = { url: string; alt: string | null };

/** Dummy picture for a product that has no photos yet: the Roven logo on a soft background. */
function LogoPlaceholder({ name }: { name: string }) {
  return (
    <div role="img" aria-label={`${name}: photo coming soon`} className="relative flex h-full w-full flex-col items-center justify-center gap-4 overflow-hidden bg-[radial-gradient(120%_90%_at_30%_15%,#f8f3e8_0%,#e9e1cf_55%,#d9cfb8_100%)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/roven-mark.png" alt="" aria-hidden="true" width={520} height={347} className="pointer-events-none absolute -bottom-10 -right-24 w-[420px] opacity-[.07]" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/roven-mark.png" alt="" aria-hidden="true" width={168} height={112} className="relative w-36 opacity-80 sm:w-44" />
      <span className="relative text-[11px] font-medium tracking-[.28em] text-mute uppercase">Photo coming soon</span>
    </div>
  );
}

/**
 * Swipeable photo carousel (scroll-snap, so touch and trackpad just work) with arrows, dots and thumbnails.
 * Children are drawn on top of the picture, e.g. the discount badge in the corner.
 */
export function ProductGallery({ images, name, children }: { images: Img[]; name: string; children?: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const count = images.length;

  function go(n: number) {
    const el = track.current;
    if (!el || count === 0) return;
    const next = (n + count) % count;
    el.scrollTo({ left: next * el.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setI(next);
  }

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-card sm:aspect-square">
        {count === 0 ? (
          <LogoPlaceholder name={name} />
        ) : (
          <div
            ref={track}
            onScroll={(e) => { const el = e.currentTarget; setI(Math.round(el.scrollLeft / el.clientWidth)); }}
            className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((im, k) => (
              <div key={im.url} className="skel relative h-full w-full shrink-0 snap-center">
                <Image src={im.url} alt={im.alt || `${name} watch, photo ${k + 1}`} fill sizes="(min-width: 1024px) 50vw, 100vw" priority={k === 0} className="object-cover" />
              </div>
            ))}
          </div>
        )}

        {children}

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(i - 1)} aria-label="Previous photo" className="absolute left-3 top-1/2 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-paper/90 text-ink shadow-md backdrop-blur transition hover:bg-ink hover:text-paper"><ArrowLeft size={18} /></button>
            <button type="button" onClick={() => go(i + 1)} aria-label="Next photo" className="absolute right-3 top-1/2 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-paper/90 text-ink shadow-md backdrop-blur transition hover:bg-ink hover:text-paper"><ArrowRight size={18} /></button>
            <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 rounded-full bg-ink/45 px-2.5 py-1.5 backdrop-blur" role="tablist" aria-label="Photos">
              {images.map((im, k) => (
                <button key={im.url} type="button" role="tab" aria-selected={k === i} aria-label={`Photo ${k + 1}`} onClick={() => go(k)} className={`h-1.5 cursor-pointer rounded-full transition-all ${k === i ? "w-5 bg-silver" : "w-1.5 bg-paper/70"}`} />
              ))}
            </div>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2.5 sm:grid-cols-6">
          {images.map((im, k) => (
            <button key={im.url} type="button" onClick={() => go(k)} aria-label={`Show photo ${k + 1}`} aria-pressed={k === i} className={`relative aspect-square cursor-pointer overflow-hidden rounded-lg border-2 transition ${k === i ? "border-steel" : "border-transparent opacity-70 hover:opacity-100"}`}>
              <Image src={im.url} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
