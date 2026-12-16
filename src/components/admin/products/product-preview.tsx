"use client";

import { useState } from "react";
import { useToast } from "../toast";
import { headingCls, labelCls, rs } from "../ui";

type Props = { name: string; description: string; tags: string[]; price: number | null; oldPrice: number | null; images: string[] };

/** The card as customers see it on the product page. It updates while you type. */
export function ProductPreview({ name, description, tags, price, oldPrice, images }: Props) {
  const toast = useToast();
  const [slide, setSlide] = useState(0);
  const n = images.length;
  const cur = n ? Math.min(slide, n - 1) : 0;
  const off = price !== null && oldPrice !== null && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;
  const go = (d: number) => n && setSlide((cur + d + n) % n);

  return (
    <section className="min-w-0 rounded-[14px] border border-[#e6e6e6] bg-white p-[22px] shadow-[0_1px_2px_rgba(0,0,0,.05),0_12px_32px_rgba(0,0,0,.05)]">
      <div className={`${labelCls} mb-1.5`}>Live preview on the website</div>
      <div className="rounded-[14px] border-[1.5px] border-[#c4c4c4] p-3.5 shadow-[0_8px_24px_rgba(0,0,0,.08)]">
        <div className="text-[10px] font-semibold tracking-[.22em] text-[#6e6e6e]">ROVEN COLLECTION</div>
        <b className={`${headingCls} mt-1 block text-[30px] leading-none font-bold`}>{name.trim() || "Product name"}</b>
        <p className="mt-2 line-clamp-2 text-[13px] leading-[1.55] text-[#4a4a4a]">{description.trim() || "Cash on delivery all across Pakistan."}</p>

        <div className="relative mt-3 flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-[linear-gradient(145deg,#f2f2f2,#d6d6d6)]">
          {tags.length > 0 && (
            <div className="absolute top-2.5 left-2.5 z-[3] flex max-w-[60%] flex-wrap gap-1">
              {tags.map((t) => <span key={t} className="bg-[#0b0b0b] px-2 py-[5px] text-[9px] font-semibold tracking-[.16em] text-white uppercase">{t}</span>)}
            </div>
          )}
          {off > 0 && (
            <div className="absolute top-2.5 right-2.5 z-[3] flex size-14 flex-col items-center justify-center rounded-full border-2 border-white bg-[#0b0b0b] font-display text-xl leading-none font-bold text-white shadow-[0_4px_12px_rgba(0,0,0,.3)]">
              {off}%<span className="text-[9px] tracking-[.2em]">OFF</span>
            </div>
          )}
          {n > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images[cur]} alt="" className="size-full object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/roven-mark.png" alt="" width={110} className="opacity-55" />
              <span className="text-[9px] font-semibold tracking-[.24em] text-[#6e6e6e]">PHOTO COMING SOON</span>
            </div>
          )}
          {n > 1 && (
            <>
              <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="absolute top-1/2 left-2 z-[3] -mt-4 size-8 cursor-pointer rounded-full bg-white/90 text-base shadow-[0_2px_8px_rgba(0,0,0,.18)]">‹</button>
              <button type="button" aria-label="Next photo" onClick={() => go(1)} className="absolute top-1/2 right-2 z-[3] -mt-4 size-8 cursor-pointer rounded-full bg-white/90 text-base shadow-[0_2px_8px_rgba(0,0,0,.18)]">›</button>
              <div className="absolute inset-x-0 bottom-2.5 z-[3] flex justify-center gap-1.5">
                {images.map((_, i) => <i key={i} className={`block h-1.5 rounded-[3px] transition-all ${i === cur ? "w-[18px] bg-[#0b0b0b]" : "w-1.5 bg-[#0b0b0b]/30"}`} />)}
              </div>
            </>
          )}
        </div>

        <div className="mt-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <b className="font-display text-[26px] leading-none font-bold">{price === null ? "Price on request" : rs(price)}</b>
            {off > 0 && oldPrice !== null && <s className="text-[13px] text-[#6e6e6e]">{rs(oldPrice)}</s>}
          </div>
          <button type="button" onClick={() => toast("On the website this jumps to the order form")} className="mt-2.5 min-h-[46px] w-full cursor-pointer rounded-[10px] border border-[#0b0b0b] bg-[#0b0b0b] text-[13px] font-semibold tracking-[.18em] text-white transition hover:bg-[#333]">
            BUY NOW
          </button>
        </div>
      </div>
      <p className="mt-2.5 text-[11px] leading-normal text-[#6e6e6e]">Buy now jumps to the order form. With no photo, the logo shows instead.</p>
    </section>
  );
}
