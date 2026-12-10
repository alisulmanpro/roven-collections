import Image from "next/image";
import Link from "next/link";
import { Search } from "./icons";

const links = [
  { href: "/products", label: "SHOP ALL" },
  { href: "/#categories", label: "CATEGORIES" },
  { href: "/#featured", label: "FEATURED" },
  { href: "/contact", label: "CONTACT" },
];

export function SiteHeader() {
  return (
    <header className="relative z-40 border-b border-line bg-paper">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-4 px-6 py-4 sm:px-10">
        <Link href="/" aria-label="Roven Collection home" className="flex items-center gap-3.5">
          <Image src="/brand/roven-mark.png" alt="" width={63} height={42} priority className="h-[42px] w-[63px]" />
          <span className="flex flex-col gap-1.5 font-display">
            <span className="text-[30px] leading-none font-bold tracking-[.3em]">ROVEN</span>
            <span className="text-[11px] leading-none font-bold tracking-[.5em] text-goldd">COLLECTION</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-9 text-[13px] font-semibold tracking-[.14em] lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nl">{l.label}</Link>
          ))}
        </nav>

        <form action="/products" role="search" className="flex w-full items-center gap-2.5 border border-[#d9d0bd] bg-white px-3.5 py-2.5 text-mute transition focus-within:border-goldd focus-within:shadow-[0_0_0_3px_rgba(217,179,108,.25)] sm:w-[240px]">
          <Search size={18} />
          <input name="q" type="search" placeholder="Search watches" aria-label="Search watches" className="w-full bg-transparent text-[13px] text-umber outline-none" />
        </form>

        <details className="group w-full lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between border border-line px-4 py-3 text-[12px] font-bold tracking-[.2em]">
            MENU <span className="transition group-open:rotate-45">+</span>
          </summary>
          <nav aria-label="Mobile" className="flex flex-col border border-t-0 border-line bg-white">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="border-b border-line px-4 py-3.5 text-[13px] font-semibold tracking-[.14em] last:border-b-0">{l.label}</Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
