"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { generalChatLink } from "@/lib/whatsapp";
import { CloseIcon, GridIcon, HelpIcon, HomeIcon, InfoIcon, MailIcon, MenuIcon, PackageIcon, TruckIcon, WatchIcon, WhatsAppIcon } from "./icons";

type Item = { href: string; label: string; icon: ReactNode };

const groups: { title: string; items: Item[] }[] = [
  {
    title: "Shop",
    items: [
      { href: "/", label: "Home", icon: <HomeIcon size={19} /> },
      { href: "/products", label: "All watches", icon: <WatchIcon size={19} /> },
      { href: "/#categories", label: "Categories", icon: <GridIcon size={19} /> },
    ],
  },
  {
    title: "Help",
    items: [
      { href: "/track", label: "Track your order", icon: <PackageIcon size={19} /> },
      { href: "/delivery", label: "Delivery", icon: <TruckIcon size={19} /> },
      { href: "/faq", label: "FAQs", icon: <HelpIcon size={19} /> },
      { href: "/contact", label: "Contact us", icon: <MailIcon size={19} /> },
      { href: "/about", label: "About us", icon: <InfoIcon size={19} /> },
    ],
  },
];

/** The page an item points to, without #anchor or ?query, for the active state. */
const pathOf = (href: string) => href.split(/[?#]/)[0] || "/";

const subscribeNoop = () => () => {};

/** Mobile navigation drawer: grouped links with icons, the current page highlighted, WhatsApp at the bottom. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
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
            className={`absolute inset-y-0 right-0 flex h-[100dvh] w-[min(88vw,380px)] flex-col overflow-y-auto rounded-l-3xl bg-paper px-5 pb-6 pt-6 shadow-[-20px_0_60px_-30px_rgba(0,0,0,.35)] transition-transform duration-300 ease-out sm:px-9 sm:pt-8 ${open ? "translate-x-0" : "translate-x-full"}`}
          >
            <div className="flex items-center justify-between pb-6">
              <Link href="/" onClick={() => setOpen(false)} aria-label="Roven Collection home" className="flex flex-col gap-1">
                <span className="font-display text-[22px] font-bold leading-none tracking-[.28em]">ROVEN</span>
                <span className="pl-0.5 text-[9px] font-semibold tracking-[.48em] text-steel">COLLECTION</span>
              </Link>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:bg-ink hover:text-white"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            {groups.map((g) => (
              <div key={g.title} className="mb-6">
                <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.25em] text-steel">{g.title}</div>
                <ul className="flex flex-col gap-1">
                  {g.items.map((item) => {
                    // Anchors on the home page (like Categories) are never "active"; only real pages are.
                    const active = !item.href.includes("#") && pathOf(item.href) === pathname;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`group flex min-h-[52px] items-center gap-3.5 rounded-xl px-3 transition-colors duration-200 ${active ? "bg-ink text-paper" : "text-ink hover:bg-card"}`}
                        >
                          <span className={`flex size-9 flex-none items-center justify-center rounded-lg ${active ? "bg-white/10 text-paper" : "bg-card text-ink group-hover:bg-white"}`}>{item.icon}</span>
                          <span className="flex-1 font-display text-[18px] font-semibold tracking-[.03em]">{item.label}</span>
                          {active ? (
                            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[.12em]">Here</span>
                          ) : (
                            <span aria-hidden="true" className="text-steel transition-transform duration-200 group-hover:translate-x-0.5">›</span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            <div className="mt-auto rounded-2xl bg-ink p-5 text-paper">
              <p className="font-serif text-2xl leading-tight">Need help choosing?</p>
              <p className="mt-1.5 text-[13px] leading-6 text-[#c4c4c4]">Message us on WhatsApp. Cash on delivery across Pakistan.</p>
              <a href={generalChatLink} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2.5 rounded-lg bg-silver px-4 py-3 text-sm font-semibold text-ink transition hover:bg-cream">
                <WhatsAppIcon size={20} /> Chat on WhatsApp
              </a>
            </div>
          </nav>
        </div>,
        document.body,
      )}
    </div>
  );
}
