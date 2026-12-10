"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, WhatsAppIcon } from "./icons";
import { Watch } from "./watch";
import { placeOrder, type OrderState } from "@/app/actions/order";
import { colourways, formatPrice } from "@/lib/products";
import type { Product } from "@/lib/schemas";

const initial: OrderState = { status: "idle" };
const rots = [-10, 6, -22, 12];

function Field({ label, name, error, children }: { label: string; name: string; error?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={name} className="flex flex-col gap-1.5 text-xs font-bold tracking-[.16em]">
      {label}
      {children}
      {error && <span role="alert" className="text-[12px] font-medium tracking-normal text-[#b3261e]">{error}</span>}
    </label>
  );
}

const input = "border border-[#d9d0bd] bg-paper px-3.5 py-3.5 text-[15px] font-normal tracking-normal outline-none transition focus:border-goldd focus:shadow-[0_0_0_3px_rgba(217,179,108,.25)]";

export function ProductOrder({ product, questionLink }: { product: Product; questionLink: string }) {
  const [c, setC] = useState(0);
  const [qty, setQty] = useState(1);
  const [state, action, pending] = useActionState(placeOrder, initial);
  const cur = colourways[c];
  const err = state.errors ?? {};

  return (
    <div className="mt-7 flex flex-wrap gap-14">
      {/* Gallery */}
      <div className="min-w-0 flex-[1_1_520px]">
        <div className="relative flex h-[420px] items-center justify-center overflow-hidden transition-colors duration-500 sm:h-[620px]" style={{ background: cur.stage }}>
          {product.tag && <span className="absolute top-5 left-5 z-10 bg-ink px-3 py-1.5 text-[11px] font-bold tracking-[.22em] text-gold">{product.tag}</span>}
          <div className="absolute h-[480px] w-[480px] rounded-full border border-umber/20" />
          <div className="fl">
            <div key={c} className="pop"><Watch look={cur.look} label={`${product.name} in ${cur.name}`} className="block h-[504px] w-[360px] max-w-[70vw] -rotate-[10deg]" style={{ height: "auto" }} /></div>
          </div>
          <span className="absolute bottom-4 left-5 text-xs tracking-[.08em] text-mute">Pick a colour below</span>
        </div>
        <div className="mt-3.5 grid grid-cols-4 gap-3">
          {colourways.map((w, k) => (
            <button key={w.name} type="button" onClick={() => setC(k)} aria-label={`View ${w.name}`} aria-pressed={k === c} className="flex h-[110px] cursor-pointer items-center justify-center overflow-hidden border-2 transition duration-300 hover:-translate-y-0.5" style={{ background: w.stage, borderColor: k === c ? "#d9b36c" : "transparent" }}>
              <Watch look={w.look} label="" className="block h-[90px] w-[64px]" style={{ transform: `rotate(${rots[k]}deg)` }} />
            </button>
          ))}
        </div>
      </div>

      {/* Info + order */}
      <div className="min-w-0 flex-[1_1_440px]">
        <div className="text-xs font-semibold tracking-[.3em] text-goldd">ROVEN COLLECTION &middot; No. {product.no}</div>
        <h1 className="mt-2.5 font-display text-6xl leading-[.95] font-bold uppercase sm:text-7xl">{product.name}</h1>
        <p className="mt-2 text-mute">{product.kind}</p>
        <div className="mt-5 font-display text-5xl font-bold">{formatPrice(product.price)}</div>
        <div className="mt-3.5 flex items-center gap-2 text-sm font-semibold text-[#2f7d4f]"><Check size={18} />In stock &middot; ready to ship</div>

        <div className="mt-7 border-t border-line pt-6">
          <div className="text-xs font-bold tracking-[.22em]">DIAL &amp; STRAP &mdash; <span className="text-goldd">{cur.name}</span></div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {colourways.map((w, k) => (
              <button key={w.name} type="button" onClick={() => setC(k)} aria-pressed={k === c} className={`flex cursor-pointer items-center gap-2.5 border-[1.5px] px-4 py-2.5 text-[13px] font-semibold transition ${k === c ? "border-ink bg-ink text-paper" : "border-[#d9d0bd] bg-white hover:border-ink"}`}>
                <span className="block h-3.5 w-3.5 rounded-full border border-black/30" style={{ background: w.dot }} />{w.name}
              </button>
            ))}
          </div>
        </div>

        {state.status === "success" ? (
          <div role="status" className="mt-7 bg-ink p-8 text-cream">
            <div className="flex items-center gap-3 text-gold"><Check size={28} /><span className="font-display text-3xl font-bold tracking-[.08em]">ORDER RECEIVED</span></div>
            <p className="mt-3 text-[15px] leading-7 text-[#c9c4b8]">Thank you. We will call or message you shortly to confirm your order. You pay cash when the watch arrives.</p>
            <Link href="/products" className="mt-5 inline-block border border-gold px-5 py-3 text-xs font-bold tracking-[.2em] text-gold transition hover:bg-gold hover:text-ink">CONTINUE SHOPPING</Link>
          </div>
        ) : (
          <form action={action} className="mt-7 flex flex-col gap-3.5 border border-line bg-white p-6 sm:p-7" noValidate>
            <h2 className="font-display text-[26px] font-bold tracking-[.1em]">PLACE YOUR ORDER</h2>
            <input type="hidden" name="productId" value={product.id} />
            <input type="hidden" name="colour" value={cur.name} />
            <input type="hidden" name="quantity" value={qty} />
            <div className="absolute -left-[9999px]" aria-hidden="true"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-bold tracking-[.16em]">QUANTITY</span>
              <div className="inline-flex items-center border border-[#d9d0bd] bg-paper">
                <button type="button" aria-label="Less" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 cursor-pointer text-xl">&minus;</button>
                <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
                <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(10, q + 1))} className="h-11 w-11 cursor-pointer text-xl">+</button>
              </div>
            </div>

            <Field label="FULL NAME" name="name" error={err.name}><input id="name" name="name" type="text" required autoComplete="name" placeholder="Your name" className={input} /></Field>
            <Field label="PHONE NUMBER" name="phone" error={err.phone}><input id="phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="03XX XXXXXXX" className={input} /></Field>
            <Field label="CITY" name="city" error={err.city}><input id="city" name="city" type="text" required autoComplete="address-level2" placeholder="Your city" className={input} /></Field>
            <Field label="FULL ADDRESS" name="address" error={err.address}><textarea id="address" name="address" required rows={2} autoComplete="street-address" placeholder="House, street, area" className={`${input} resize-y`} /></Field>

            {state.status === "error" && state.message && <p role="alert" className="text-sm font-medium text-[#b3261e]">{state.message}</p>}

            <button type="submit" disabled={pending} className="mt-1.5 flex cursor-pointer items-center justify-center gap-3.5 bg-gold px-5 py-5 text-sm font-bold tracking-[.22em] text-ink transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink hover:text-gold disabled:cursor-wait disabled:opacity-60">
              {pending ? "SENDING..." : <>PLACE ORDER &middot; CASH ON DELIVERY <ArrowUpRight size={18} /></>}
            </button>
            <p className="text-[13px] leading-6 text-mute">No payment now. We call or message you to confirm, then deliver. You pay the rider when it arrives.</p>
          </form>
        )}

        <a href={questionLink} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-3 border border-ink px-5 py-4 text-[13px] font-bold tracking-[.2em] transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink hover:text-paper">
          <WhatsAppIcon size={20} /> ASK A QUESTION ON WHATSAPP
        </a>
        <div className="mt-4 flex items-center gap-2.5 text-sm text-mute"><span className="text-goldd"><Check size={20} /></span>Cash on delivery across Pakistan</div>
      </div>
    </div>
  );
}
