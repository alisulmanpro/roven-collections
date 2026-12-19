import Image from "next/image";
import Link from "next/link";
import { MobileMenu } from "./mobile-menu";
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
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3 sm:px-10 sm:py-3.5">
        <Link href="/" aria-label="Roven Collection home" className="flex items-center gap-3 sm:gap-3.5">
          <Image src="/brand/roven-mark.png" alt="" width={63} height={42} priority className="h-9 w-[54px] sm:h-[42px] sm:w-[63px]" />
          <span className="flex flex-col gap-1.5 font-display">
            <span className="text-[22px] leading-none font-bold tracking-[.3em] sm:text-[26px]">ROVEN</span>
            <span className="text-[10px] leading-none font-bold tracking-[.5em] text-steel sm:text-[11px]">COLLECTION</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 text-sm font-medium lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nl">{l.label}</Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <SearchModal />
          <MobileMenu links={links} />
        </div>
      </div>
    </header>
  );
}
