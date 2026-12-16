import Image from "next/image";
import Link from "next/link";
import { SearchModal } from "./search-modal";

const links = [
  { href: "/products", label: "Shop all" },
  { href: "/#categories", label: "Categories" },
  { href: "/#how", label: "How it works" },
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
            <span className="text-[11px] leading-none font-bold tracking-[.5em] text-steel">COLLECTION</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 text-sm font-medium lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nl">{l.label}</Link>
          ))}
        </nav>

        <SearchModal />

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
