"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, WhatsAppIcon } from "./icons";
import { Watch } from "./watch";
import { colourways, formatPrice } from "@/lib/products";
import { orderSchema, type Product } from "@/lib/schemas";

type OrderState = {
  status: "idle" | "success" | "error";
  message?: string;
  orderNo?: string;
  errors?: Partial<Record<string, string>>;
};

const initial: OrderState = { status: "idle" };
const rots = [-10, 6, -22, 12];

function Field({ label, name, error, children }: { label: string; name: string; error?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={name} className="flex flex-col gap-1.5 text-sm font-semibold">
      {label}
      {children}
      {error && <span role="alert" className="text-[12px] font-medium tracking-normal text-[#b3261e]">{error}</span>}
    </label>
  );
}

const input = "rounded-lg border border-[#d9d0bd] bg-white px-3.5 py-3 text-[15px] font-normal tracking-normal outline-none transition focus:border-goldd focus:shadow-[0_0_0_3px_rgba(217,179,108,.25)]";

export function ProductOrder({ product, questionLink }: { product: Product; questionLink: string }) {
  const [c, setC] = useState(0);
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<OrderState>(initial);
  const [pending, setPending] = useState(false);
  // One key per order attempt: a double click or a retry cannot save two orders.
  const [idemKey] = useState(() => crypto.randomUUID());

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const parsed = orderSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
      setState({ status: "error", message: "Please check the highlighted fields.", errors });
      return;
    }
    setPending(true);
    try {
      const res = await fetch("/api/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": idemKey },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setState({ status: "success", orderNo: data.orderNo });
      } else if (res.status === 400 && Array.isArray(data?.error?.details)) {
        const errors: Record<string, string> = {};
        for (const d of data.error.details as { path: string; message: string }[]) errors[d.path || "form"] ??= d.message;
        setState({ status: "error", message: "Please check the highlighted fields.", errors });
      } else if (res.status === 429) {
        setState({ status: "error", message: "Too many tries. Please wait a little and try again." });
      } else {
        setState({ status: "error", message: data?.error?.message ?? "We could not save your order. Please try again." });
      }
    } catch {
      setState({ status: "error", message: "No connection. Please check your internet and try again." });
    } finally {
      setPending(false);
    }
  }
  const cur = colourways[c];
  const err = state.errors ?? {};

  return (
    <div className="mt-7 flex flex-wrap gap-14">
      {/* Gallery */}
      <div className="min-w-0 flex-[1_1_520px]">
        <div className="relative flex h-[420px] items-center justify-center overflow-hidden rounded-2xl transition-colors duration-500 sm:h-[620px]" style={{ background: cur.stage }}>
          {product.tag && <span className="absolute top-4 left-4 z-10 rounded-full bg-ink px-3 py-1 text-[11px] font-medium text-gold">{product.tag}</span>}
          <div className="absolute h-[480px] w-[480px] rounded-full border border-umber/20" />
          <div className="fl">
            <div key={c} className="pop"><Watch look={cur.look} label={`${product.name} in ${cur.name}`} className="block h-[504px] w-[360px] max-w-[70vw] -rotate-[10deg]" style={{ height: "auto" }} /></div>
          </div>
          <span className="absolute bottom-4 left-5 text-xs tracking-[.08em] text-mute">Pick a colour below</span>
        </div>
        <div className="mt-3.5 grid grid-cols-4 gap-3">
          {colourways.map((w, k) => (
            <button key={w.name} type="button" onClick={() => setC(k)} aria-label={`View ${w.name}`} aria-pressed={k === c} className="flex h-[110px] cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 transition duration-300 hover:-translate-y-0.5" style={{ background: w.stage, borderColor: k === c ? "#d9b36c" : "transparent" }}>
              <Watch look={w.look} label="" className="block h-[90px] w-[64px]" style={{ transform: `rotate(${rots[k]}deg)` }} />
            </button>
          ))}
        </div>
      </div>

      {/* Info + order */}
      <div className="min-w-0 flex-[1_1_440px]">
        <div className="text-xs font-medium tracking-[.22em] text-goldd uppercase">Roven Collection &middot; No. {product.no}</div>
        <h1 className="mt-2 font-serif text-5xl leading-[1.05] sm:text-6xl">{product.name}</h1>
        <p className="mt-2 text-mute">{product.kind}</p>
        <div className="mt-4 text-3xl font-semibold">{formatPrice(product.price)}</div>
        <div className="mt-3.5 flex items-center gap-2 text-sm font-semibold text-[#2f7d4f]"><Check size={18} />In stock &middot; ready to ship</div>

        <div className="mt-7 border-t border-line pt-6">
          <div className="text-sm font-semibold">Dial &amp; strap &mdash; <span className="text-goldd">{cur.name}</span></div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {colourways.map((w, k) => (
              <button key={w.name} type="button" onClick={() => setC(k)} aria-pressed={k === c} className={`flex cursor-pointer items-center gap-2.5 rounded-lg border-[1.5px] px-4 py-2.5 text-[13px] font-medium transition ${k === c ? "border-ink bg-ink text-paper" : "border-[#d9d0bd] bg-white hover:border-ink"}`}>
                <span className="block h-3.5 w-3.5 rounded-full border border-black/30" style={{ background: w.dot }} />{w.name}
              </button>
            ))}
          </div>
        </div>

        {state.status === "success" ? (
          <div role="status" className="mt-7 rounded-2xl bg-ink p-8 text-cream">
            <div className="flex items-center gap-3 text-gold"><Check size={28} /><span className="font-serif text-3xl">Order received</span></div>
            {state.orderNo && <p className="mt-2 text-sm text-gold">Order number: {state.orderNo}</p>}
            <p className="mt-3 text-[15px] leading-7 text-[#c9c4b8]">Thank you. We will call or message you shortly to confirm your order. You pay cash when the watch arrives.</p>
            <p className="mt-2 text-[13px] leading-6 text-[#a39f95]">Delivery charge depends on your location. We will tell you on the call, and it is refundable before shipping.</p>
            <Link href="/products" className="mt-5 inline-block rounded-lg border border-gold px-5 py-3 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">Continue shopping</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-7 flex flex-col gap-3.5 rounded-2xl bg-card p-6 sm:p-7" noValidate>
            <h2 className="font-serif text-3xl">Place your order</h2>
            <input type="hidden" name="productId" value={product.id} />
            <input type="hidden" name="colour" value={cur.name} />
            <input type="hidden" name="quantity" value={qty} />
            <div className="absolute -left-[9999px]" aria-hidden="true"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>

            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold">Quantity</span>
              <div className="inline-flex items-center rounded-lg border border-[#d9d0bd] bg-white">
                <button type="button" aria-label="Less" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 cursor-pointer text-xl">&minus;</button>
                <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
                <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(10, q + 1))} className="h-11 w-11 cursor-pointer text-xl">+</button>
              </div>
            </div>

            <Field label="Full name" name="name" error={err.name}><input id="name" name="name" type="text" required autoComplete="name" placeholder="Your name" className={input} /></Field>
            <Field label="Phone number" name="phone" error={err.phone}><input id="phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="03XX XXXXXXX" className={input} /></Field>
            <Field label="City" name="city" error={err.city}><input id="city" name="city" type="text" required autoComplete="address-level2" placeholder="Your city" className={input} /></Field>
            <Field label="Full address" name="address" error={err.address}><textarea id="address" name="address" required rows={2} autoComplete="street-address" placeholder="House, street, area" className={`${input} resize-y`} /></Field>

            {state.status === "error" && state.message && <p role="alert" className="text-sm font-medium text-[#b3261e]">{state.message}</p>}

            <button type="submit" disabled={pending} className="mt-1.5 flex cursor-pointer items-center justify-center gap-3 rounded-lg bg-ink px-5 py-4 text-sm font-semibold text-paper transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold hover:text-ink disabled:cursor-wait disabled:opacity-60">
              {pending ? "Sending..." : <>Place order &middot; Cash on delivery <ArrowUpRight size={16} /></>}
            </button>
            <p className="text-[13px] leading-6 text-mute">No payment now. We call or message you to confirm, then deliver. You pay the rider when it arrives.</p>
          </form>
        )}

        <a href={questionLink} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center justify-center gap-2.5 rounded-lg border border-ink px-5 py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink hover:text-paper">
          <WhatsAppIcon size={20} /> Ask a question on WhatsApp
        </a>
        <div className="mt-4 flex items-center gap-2.5 text-sm text-mute"><span className="text-goldd"><Check size={20} /></span>Cash on delivery across Pakistan</div>
      </div>
    </div>
  );
}
