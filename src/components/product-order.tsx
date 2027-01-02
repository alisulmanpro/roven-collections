"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, WhatsAppIcon } from "./icons";
import { ProductGallery } from "./product-gallery";
import { colourways, formatPrice } from "@/lib/products";
import { splitTags } from "@/lib/tags";
import { orderSchema } from "@/lib/schemas";
import type { ProductDetail } from "@/server/catalog";

type OrderState = {
  status: "idle" | "success" | "error";
  message?: string;
  orderNo?: string;
  errors?: Partial<Record<string, string>>;
};

const initial: OrderState = { status: "idle" };

function Field({ label, name, error, children }: { label: string; name: string; error?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={name} className="flex flex-col gap-1.5 text-sm font-semibold">
      {label}
      {children}
      {error && <span role="alert" className="text-[12px] font-medium tracking-normal text-[#4f4f4f]">{error}</span>}
    </label>
  );
}

const input = "rounded-lg border border-[#d1d1d1] bg-white px-3.5 py-3 text-[15px] font-normal tracking-normal outline-none transition focus:border-steel focus:shadow-[0_0_0_3px_rgba(182,182,182,.25)]";

export const DEFAULT_DELIVERY_NOTE = "Delivery charge depends on your location. We will tell you on the call, and it is refundable before shipping.";

type Option = { name: string; dot: string; inStock: boolean };

/**
 * The colours a customer can pick. Products with colours saved in the admin panel use those
 * (the server only accepts those names); products without any use the starter colourways.
 */
function colourOptions(product: ProductDetail): Option[] {
  if (product.colours.length > 0) return product.colours.map((c) => ({ name: c.name, dot: c.hex ?? "#b6b6b6", inStock: c.inStock }));
  return colourways.map((w) => ({ name: w.name, dot: w.dot, inStock: true }));
}

export function ProductOrder({ product, questionLink, deliveryNote }: { product: ProductDetail; questionLink: string; deliveryNote?: string }) {
  const options = colourOptions(product);
  const anyInStock = options.some((o) => o.inStock);
  const [c, setC] = useState(() => Math.max(0, options.findIndex((o) => o.inStock)));
  const [toast, setToast] = useState<string | null>(null);
  const [more, setMore] = useState(false);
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
        setToast(data.orderNo ? `Order ${data.orderNo} received. We will call you to confirm.` : "Order received. We will call you to confirm.");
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
  const cur = options[c] ?? options[0];

  // The toast hides itself after a few seconds.
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);
  const off = product.price !== null && product.oldPrice && product.oldPrice > product.price ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const blurb = product.description?.trim() || `${product.kind}. Delivered to your door with cash on delivery across Pakistan.`;
  const err = state.errors ?? {};

  return (
    <div className="mt-7 flex flex-wrap gap-14">
      {/* Card: name, short description, photos, price and buy button */}
      <div className="min-w-0 flex-[1_1_520px]">
        <div className="text-xs font-medium tracking-[.22em] text-steel uppercase">Roven Collection &middot; No. {product.no}</div>
        <h1 className="mt-2 font-serif text-5xl leading-[1.05] sm:text-6xl">{product.name}</h1>
        <div className="mt-3 max-w-[560px]">
          <p className={`text-[15px] leading-7 text-mute ${more ? "" : "line-clamp-2"}`}>{blurb}</p>
          {blurb.length > 110 && (
            <button type="button" onClick={() => setMore((m) => !m)} aria-expanded={more} className="mt-1 cursor-pointer text-[13px] font-semibold text-steel underline underline-offset-4">{more ? "Show less" : "Read more"}</button>
          )}
        </div>

        <div className="mt-6">
          <ProductGallery images={product.images} name={product.name}>
            <div className="absolute top-4 left-4 z-10 flex max-w-[60%] flex-wrap gap-1.5">
              {splitTags(product.tag).map((t) => <span key={t} className="rounded-full bg-ink px-3 py-1 text-[11px] font-medium text-silver">{t}</span>)}
            </div>
            {off > 0 && (
              <span className="pop absolute top-4 right-4 z-10 flex size-[68px] flex-col items-center justify-center rounded-full bg-ink text-silver shadow-[0_8px_24px_rgba(0,0,0,.3)] ring-2 ring-silver/70" aria-label={`${off} percent off`}>
                <span className="font-display text-2xl leading-none font-bold">{off}%</span>
                <span className="text-[10px] font-semibold tracking-[.18em]">OFF</span>
              </span>
            )}
          </ProductGallery>
        </div>

        <div className="mt-5 flex flex-col items-stretch gap-4 rounded-2xl bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-6">
          <div>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
              <span className="font-display text-[32px] leading-none font-bold tracking-[-.035em] sm:text-4xl">{formatPrice(product.price)}</span>
              {off > 0 && product.oldPrice && <s className="text-base text-mute">{formatPrice(product.oldPrice)}</s>}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold text-[#4a4a4a]">
              {off > 0 && product.price !== null && product.oldPrice ? <span className="rounded-md bg-ink px-2 py-0.5 text-xs text-silver">Save {formatPrice(product.oldPrice - product.price)}</span> : null}
              {product.inStock ? <><Check size={18} />In stock &middot; ready to ship</> : <span className="text-[#4f4f4f]">Out of stock</span>}
            </div>
          </div>
          <a href="#order" className="flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-lg bg-ink px-7 py-4 text-base font-bold text-paper shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-silver hover:text-ink sm:w-auto sm:min-w-[190px]">
            Buy now <ArrowUpRight size={16} />
          </a>
        </div>
      </div>

      {/* Colour and order form */}
      <div id="order" className="min-w-0 flex-[1_1_440px] scroll-mt-6">
        <div>
          <div className="text-sm font-semibold">Dial &amp; strap &mdash; <span className="text-steel">{cur.name}</span></div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {options.map((w, k) => (
              <button key={w.name} type="button" disabled={!w.inStock} onClick={() => setC(k)} aria-pressed={k === c} className={`flex cursor-pointer items-center gap-2.5 rounded-lg border-[1.5px] px-4 py-2.5 text-[13px] font-medium transition disabled:cursor-not-allowed disabled:opacity-45 ${k === c ? "border-ink bg-ink text-paper" : "border-[#d1d1d1] bg-white hover:border-ink"}`}>
                <span className="block h-3.5 w-3.5 rounded-full border border-black/30" style={{ background: w.dot }} />{w.name}{!w.inStock && <span className="text-[11px] text-mute">· sold out</span>}
              </button>
            ))}
          </div>
        </div>

        {state.status === "success" ? (
          <div role="status" className="mt-7 rounded-2xl bg-ink p-8 text-cream">
            <div className="flex items-center gap-3 text-silver"><Check size={28} /><span className="font-serif text-3xl">Order received</span></div>
            {state.orderNo && <p className="mt-2 text-sm text-silver">Order number: {state.orderNo}</p>}
            <p className="mt-3 text-[15px] leading-7 text-[#c4c4c4]">Thank you. We will call or message you shortly to confirm your order. You pay cash when the watch arrives.</p>
            <p className="mt-2 text-[13px] leading-6 text-[#9f9f9f]">{deliveryNote?.trim() || DEFAULT_DELIVERY_NOTE}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href="/track" className="inline-block rounded-lg bg-silver px-5 py-3 text-sm font-semibold text-ink transition hover:bg-cream">Track your order</Link>
              <Link href="/products" className="inline-block rounded-lg border border-silver px-5 py-3 text-sm font-semibold text-silver transition hover:bg-silver hover:text-ink">Continue shopping</Link>
            </div>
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
              <div className="inline-flex items-center rounded-lg border border-[#d1d1d1] bg-white">
                <button type="button" aria-label="Less" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 cursor-pointer text-xl">&minus;</button>
                <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
                <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(10, q + 1))} className="h-11 w-11 cursor-pointer text-xl">+</button>
              </div>
            </div>

            <Field label="Full name" name="name" error={err.name}><input id="name" name="name" type="text" required autoComplete="name" placeholder="Your name" className={input} /></Field>
            <Field label="Phone number" name="phone" error={err.phone}><input id="phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="03XX XXXXXXX" className={input} /></Field>
            <Field label="City" name="city" error={err.city}><input id="city" name="city" type="text" required autoComplete="address-level2" placeholder="Your city" className={input} /></Field>
            <Field label="Full address" name="address" error={err.address}><textarea id="address" name="address" required rows={2} autoComplete="street-address" placeholder="House, street, area" className={`${input} resize-y`} /></Field>

            {state.status === "error" && state.message && <p role="alert" className="text-sm font-medium text-[#4f4f4f]">{state.message}</p>}

            {!anyInStock && <p role="alert" className="text-sm font-medium text-[#4f4f4f]">This watch is sold out right now. Ask us on WhatsApp when it is back.</p>}
            <button type="submit" disabled={pending || !anyInStock} className="mt-1.5 flex cursor-pointer items-center justify-center gap-3 rounded-lg bg-ink px-5 py-4 text-sm font-semibold text-paper transition-all duration-300 hover:-translate-y-0.5 hover:bg-silver hover:text-ink disabled:cursor-wait disabled:opacity-60">
              {pending ? "Sending..." : <>Place order &middot; Cash on delivery <ArrowUpRight size={16} /></>}
            </button>
            <p className="text-[13px] leading-6 text-mute">No payment now. We call or message you to confirm, then deliver. You pay the rider when it arrives.</p>
          </form>
        )}

        <a href={questionLink} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center justify-center gap-2.5 rounded-lg border border-ink px-5 py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink hover:text-paper">
          <WhatsAppIcon size={20} /> Ask a question on WhatsApp
        </a>
        <div className="mt-4 flex items-center gap-2.5 text-sm text-mute"><span className="text-steel"><Check size={20} /></span>Cash on delivery across Pakistan</div>
      </div>

      {toast && (
        <div role="status" aria-live="polite" className="fade-in fixed inset-x-4 bottom-24 z-[70] mx-auto flex max-w-[420px] items-center gap-3 rounded-xl bg-ink px-4 py-3.5 text-sm font-medium text-paper shadow-[0_18px_40px_-12px_rgba(0,0,0,.55)] sm:bottom-8">
          <span className="text-silver"><Check size={20} /></span>
          <span className="flex-1">{toast}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Close" className="cursor-pointer px-1 text-lg leading-none text-silver">×</button>
        </div>
      )}
    </div>
  );
}
