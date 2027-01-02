import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, WhatsAppIcon } from "./icons";
import { generalChatLink } from "@/lib/whatsapp";

/** Dark title band at the top of the help pages (about, contact, delivery, FAQ, track). */
export function InfoHero({ crumb, eyebrow, first, accent, intro, children }: { crumb: string; eyebrow: string; first: string; accent?: string; intro: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-10 sm:pt-8">
      <nav aria-label="Breadcrumb" className="mb-4 flex gap-2.5 px-2 text-[13px] text-[#848484] sm:px-0">
        <Link className="nl" href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-umber">{crumb}</span>
      </nav>
      <header className="relative overflow-hidden rounded-3xl bg-ink px-6 py-10 text-paper sm:px-12 sm:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -bottom-28 size-56 rounded-full border border-white/10" />
        <div className="relative max-w-[720px]">
          <div className="text-xs font-semibold tracking-[.3em] text-silver uppercase">{eyebrow}</div>
          <h1 className="mt-3 font-display text-5xl leading-[.95] font-bold uppercase sm:text-7xl">
            {first}{accent && <> <span className="font-serif font-normal text-silver normal-case italic">{accent}</span></>}
          </h1>
          <p className="mt-5 max-w-[560px] text-[15px] leading-7 text-[#c4c4c4] sm:text-base">{intro}</p>
          {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
        </div>
      </header>
    </div>
  );
}

/** A white card with an icon, title and text. */
export function InfoCard({ icon, title, children }: { icon?: ReactNode; title: string; children: ReactNode }) {
  return (
    <div data-reveal className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition duration-300 hover:border-ink sm:p-7">
      {icon && <span className="flex size-12 items-center justify-center rounded-xl bg-ink text-white">{icon}</span>}
      <h3 className="font-display text-2xl leading-tight font-bold tracking-[.04em] uppercase">{title}</h3>
      <div className="text-[14px] leading-6 text-mute">{children}</div>
    </div>
  );
}

/** Numbered steps, one card each. */
export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.title} data-reveal className="relative rounded-2xl border border-line bg-white p-6">
          <span className="font-display text-5xl leading-none font-bold text-transparent [-webkit-text-stroke:1.5px_var(--color-ink)]">0{i + 1}</span>
          <h3 className="mt-4 font-display text-xl font-bold tracking-[.05em] uppercase">{s.title}</h3>
          <p className="mt-1.5 text-[14px] leading-6 text-mute">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function InfoSection({ eyebrow, title, children }: { eyebrow?: string; title: string; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-[1280px] px-4 pt-14 sm:px-10 sm:pt-20">
      <div className="mb-6 px-2 sm:px-0">
        {eyebrow && <div className="text-xs font-semibold tracking-[.3em] text-steel uppercase">{eyebrow}</div>}
        <h2 className="mt-2 font-display text-4xl leading-none font-bold uppercase sm:text-5xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}

/** Closing band: shop or chat. */
export function HelpCta({ title = "Still have a question?", text = "Message us on WhatsApp. We reply to every message." }: { title?: string; text?: string }) {
  return (
    <section className="mx-auto max-w-[1280px] px-4 pt-14 sm:px-10 sm:pt-20">
      <div className="flex flex-col gap-5 rounded-3xl bg-card p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl">{title}</h2>
          <p className="mt-1.5 text-[15px] text-mute">{text}</p>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <a href={generalChatLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2.5 rounded-lg bg-ink px-6 py-3.5 text-sm font-semibold text-paper transition hover:-translate-y-0.5">
            <WhatsAppIcon size={20} /> Chat on WhatsApp
          </a>
          <Link href="/products" className="flex items-center justify-center gap-2 rounded-lg border border-ink px-6 py-3.5 text-sm font-semibold transition hover:bg-ink hover:text-paper">
            Shop watches <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export const heroBtn = "inline-flex items-center gap-2.5 rounded-lg bg-silver px-5 py-3 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-cream";
export const heroBtnGhost = "inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-paper transition hover:bg-white/10";
