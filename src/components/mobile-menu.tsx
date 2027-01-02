"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CloseIcon, MenuIcon } from "./icons";

type MenuLink = { href: string; label: string };

const menuLinks = [
  { href: "/", label: "Home", emphasis: true },
  { href: "/#categories", label: "Categories", emphasis: true },
  { href: "/delivery", label: "Track Your Order", emphasis: false },
  { href: "/contact", label: "Contact Us", emphasis: true },
  { href: "/about", label: "About Us", emphasis: false },
  { href: "/contact#faqs", label: "FAQs", emphasis: false },
  { href: "/contact#support", label: "Help & Support", emphasis: false },
];

const subscribeNoop = () => () => {};

/** Clean, accessible mobile navigation drawer. */
export function MobileMenu(_props: { links: MenuLink[] }) {
  const [open, setOpen] = useState(false);
  // True only in the browser, so the drawer portal never renders on the server.
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    const focusable = () =>
      panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ) ?? [];

    closeRef.current?.focus();
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = Array.from(focusable());
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="group flex size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink transition duration-300 hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <MenuIcon size={21} />
      </button>

      {mounted && createPortal(
        <div
          className={`fixed inset-0 z-[70] transition-[visibility] duration-300 ${open ? "visible" : "invisible"}`}
          aria-hidden={!open}
        >
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
            className={`absolute inset-0 cursor-default bg-ink/50 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
          />
          <nav
            ref={panelRef}
            id="mobile-menu"
            aria-label="Mobile navigation"
            aria-modal="true"
            role="dialog"
            className={`absolute inset-y-0 right-0 flex h-[100dvh] w-[min(90vw,400px)] flex-col overflow-y-auto border-l border-line bg-paper px-6 pb-7 pt-6 shadow-[-20px_0_60px_-30px_rgba(0,0,0,.35)] transition-transform duration-300 ease-out sm:px-9 sm:pt-8 ${open ? "translate-x-0" : "translate-x-full"}`}
          >
            <div className="flex items-center justify-between border-b border-line pb-5">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                aria-label="Roven Collection home"
                className="flex flex-col gap-1"
              >
                <span className="font-display text-[22px] font-bold leading-none tracking-[.28em]">ROVEN</span>
                <span className="pl-0.5 text-[9px] font-semibold tracking-[.48em] text-steel">COLLECTION</span>
              </Link>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="pb-3 pt-7">
              <span className="text-[10px] font-semibold uppercase tracking-[.25em] text-steel">Menu</span>
            </div>

            <ul className="flex flex-col">
              {menuLinks.map((link, index) => (
                <li key={link.href + link.label} className="border-b border-line/90">
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="group flex min-h-[59px] items-center justify-between gap-4 py-3 text-ink transition-colors duration-200 hover:text-steel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span className="flex items-center gap-4">
                      <span className="w-5 text-[10px] tabular-nums tracking-wider text-steel">0{index + 1}</span>
                      <span className={`font-display text-[19px] tracking-[.035em] ${link.emphasis ? "font-semibold" : "font-medium"}`}>
                        {link.label}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-lg text-steel transition-transform duration-200 group-hover:translate-x-1">↗</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-auto border-t border-line pt-5">
              <p className="text-center text-[9px] font-medium uppercase tracking-[.25em] text-steel">
                Roven Collection
              </p>
            </div>
          </nav>
        </div>,
        document.body,
      )}
    </div>
  );
}
