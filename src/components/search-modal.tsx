"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search } from "./icons";
import { ProductImage } from "./product-image";
import { categories, formatPrice } from "@/lib/products";
import type { Product } from "@/lib/schemas";

type Item = Omit<Product, "id"> & { slug: string; oldPrice: number | null };

/** Search box in the header. Opens a modal, asks GET /api/v1/products?q=... while you type. */
export function SearchModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const term = q.trim();

  // Short pause after typing, then ask the backend. Empty box shows the first watches.
  useEffect(() => {
    if (!open) return;
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      setState("loading");
      try {
        const params = new URLSearchParams({ limit: term ? "6" : "4" });
        if (term) params.set("q", term);
        const res = await fetch(`/api/v1/products?${params}`, { signal: ctl.signal });
        if (!res.ok) throw new Error("bad");
        const data = (await res.json()) as { items: Item[] };
        setItems(data.items);
        setState("idle");
      } catch (e) {
        if ((e as Error).name !== "AbortError") setState("error");
      }
    }, term ? 300 : 0);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [open, term]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    input.current?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!term) return;
    close();
    router.push(`/products?q=${encodeURIComponent(term)}`);
  }

  return (
    <>
      <button ref={button} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="hidden w-[240px] cursor-pointer items-center gap-2.5 rounded-full border border-[#d1d1d1] bg-white px-4 py-2.5 text-left text-[13px] text-mute transition hover:border-ink lg:flex">
        <Search size={18} /> Search watches
      </button>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="Search watches" className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#d1d1d1] bg-white text-ink transition hover:border-ink lg:hidden">
        <Search size={20} />
      </button>
      {open && createPortal(
        <div onClick={close} className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/55 px-5 pt-20 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-label="Search watches" onClick={(e) => e.stopPropagation()} className="flex max-h-[78vh] w-full max-w-[680px] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_40px_80px_-20px_rgba(0,0,0,.5)]">
            <form onSubmit={submit} role="search" className="flex items-center gap-3.5 border-b border-line px-[22px] py-[18px]">
              <span className="text-mute"><Search size={20} /></span>
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} maxLength={60} placeholder="Search by name, for example GMT" aria-label="Search watches" className="flex-1 bg-transparent text-lg font-medium text-umber outline-none" />
              <button type="button" onClick={close} aria-label="Close search" className="cursor-pointer rounded-lg border border-[#d1d1d1] px-2.5 py-1 text-[11px] font-semibold tracking-[.1em] text-mute">ESC</button>
            </form>
            <div className="overflow-auto px-2.5 pt-2 pb-1.5" aria-live="polite">
              {!term && (
                <>
                  <div className="px-3 pt-2.5 pb-1 text-[11px] font-semibold tracking-[.2em] text-[#848484]">POPULAR</div>
                  <div className="flex flex-wrap gap-2 px-3 pt-1.5 pb-3">
                    {categories.map((c) => <Link key={c.id} href={`/products?category=${c.id}`} onClick={() => setOpen(false)} className="rounded-full border border-[#d1d1d1] px-4 py-2 text-xs font-semibold tracking-[.1em] uppercase transition hover:border-ink">{c.name}</Link>)}
                  </div>
                </>
              )}
              <div className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-[.2em] text-[#848484]">{term ? (state === "loading" ? "SEARCHING..." : `${items.length} ${items.length === 1 ? "RESULT" : "RESULTS"}`) : "TRENDING WATCHES"}</div>
              {state === "error" && <p className="px-3 py-6 text-center text-sm text-mute">Could not search right now. Please try again.</p>}
              {items.map((it) => (
                <Link key={it.slug} href={`/products/${it.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-4 rounded-[14px] px-3 py-2.5 transition hover:bg-cream">
                  <div className="relative size-16 flex-none overflow-hidden rounded-[14px] bg-card"><ProductImage product={{ ...it, id: it.slug }} drawingWidth={34} sizes="64px" /></div>
                  <div className="min-w-0 flex-1"><div className="truncate font-display text-xl leading-tight font-bold tracking-[.06em]">{it.name}</div><div className="truncate text-xs text-[#848484]">{it.kind}</div></div>
                  <div className="text-right"><div className="font-display text-xl font-bold">{formatPrice(it.price)}</div>{it.oldPrice && it.price !== null && it.oldPrice > it.price && <s className="text-[11px] text-[#848484]">{formatPrice(it.oldPrice)}</s>}</div>
                </Link>
              ))}
              {term && state === "idle" && items.length === 0 && (
                <div className="px-3 py-9 text-center text-mute"><div className="font-display text-2xl font-bold text-umber">No watch found</div><p className="mt-1 text-[13px]">Try another word, or open a category.</p></div>
              )}
            </div>
            <Link href={term ? `/products?q=${encodeURIComponent(term)}` : "/products"} onClick={() => setOpen(false)} className="flex items-center justify-between border-t border-line bg-paper px-[22px] py-4 text-xs font-semibold tracking-[.14em]">
              <span>{term ? `See all results for "${term}"` : "Browse all watches"}</span><span className="text-mute">{term ? `/products?q=${term}` : "/products"}</span>
            </Link>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
