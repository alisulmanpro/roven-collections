"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CloseIcon, MenuIcon } from "./icons";

/** Menu icon for phones and tablets. Opens a panel from the right with the page links. */
export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="mobile-menu" className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#d1d1d1] bg-white text-ink transition hover:border-ink">
        <MenuIcon size={22} />
      </button>
      {/* In a portal: the header blurs its background, which would trap a fixed panel inside the header. */}
      {open && createPortal(
        <div className="fixed inset-0 z-[70]">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 cursor-default bg-ink/55 backdrop-blur-sm" />
          <nav id="mobile-menu" aria-label="Mobile" className="absolute top-0 right-0 flex h-full w-[min(86vw,340px)] flex-col bg-paper px-6 py-5 shadow-[-20px_0_60px_-20px_rgba(0,0,0,.5)]">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-bold tracking-[.3em]">MENU</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#d1d1d1] bg-white"><CloseIcon size={20} /></button>
            </div>
            <ul className="mt-6 flex flex-col">
              {links.map((l) => (
                <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)} className="block border-b border-line py-4 font-display text-2xl font-bold tracking-[.08em] uppercase">{l.label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>,
        document.body,
      )}
    </div>
  );
}
