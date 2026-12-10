import Image from "next/image";
import Link from "next/link";
import { Search } from "./icons";

const links = [
  { href: "/products", label: "Shop all" },
  { href: "/#categories", label: "Categories" },
  { href: "/#featured", label: "Featured" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-4 px-6 py-3.5 sm:px-10">
        <Link href="/" aria-label="Roven Collection home" className="flex items-center gap-3.5">
          <Image src="/brand/roven-mark.png" alt="" width={63} height={42} priority className="h-[42px] w-[63px]" />
          <span className="flex flex-col gap-1.5 font-display">
            <span className="text-[26px] leading-none font-bold tracking-[.3em]">ROVEN</span>
            <span className="text-[11px] leading-none font-bold tracking-[.5em] text-goldd">COLLECTION</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 text-sm font-medium lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nl">{l.label}</Link>
          ))}
        </nav>

        <form action="/products" role="search" className="flex w-full items-center gap-2.5 rounded-full border border-[#d9d0bd] bg-white px-4 py-2.5 text-mute transition focus-within:border-goldd focus-within:shadow-[0_0_0_3px_rgba(217,179,108,.25)] sm:w-[240px]">
          <Search size={18} />
          <input name="q" type="search" placeholder="Search watches" aria-label="Search watches" className="w-full bg-transparent text-[13px] text-umber outline-none" />
        </form>

        <details className="group w-full lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg border border-line px-4 py-3 text-sm font-medium">
            Menu <span className="transition group-open:rotate-45">+</span>
          </summary>
          <nav aria-label="Mobile" className="mt-2 flex flex-col overflow-hidden rounded-lg border border-line bg-white">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="border-b border-line px-4 py-3.5 text-sm font-medium last:border-b-0">{l.label}</Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
