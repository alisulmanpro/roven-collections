import Image from "next/image";
import { siteConfig } from "@/lib/config";
import { generalOrderLink } from "@/lib/whatsapp";
import { ArrowUpRight } from "./icons";

const links = [
  { href: "#catalogue", label: "CATALOGUE", dot: true },
  { href: "#spotlight", label: "SPOTLIGHT", dot: false },
  { href: "#how", label: "HOW TO ORDER", dot: false },
];

export function Navbar() {
  return (
    <div className="bg-skin text-umber">
      {/* top strip */}
      <div className="bg-ink">
        <div className="mx-auto flex max-w-[1360px] flex-wrap justify-between gap-3 px-6 py-2.5 text-[11px] font-semibold tracking-[.24em] text-skin md:px-10">
          <span>EST. PUNJAB · PAKISTAN</span>
          <span className="hidden text-gold sm:inline">{siteConfig.saleLabel}</span>
          <span>COD · DELIVERY ALL OVER PAKISTAN</span>
        </div>
      </div>

      <header className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-7 px-6 pt-5 pb-6 md:px-10">
        <a href="#top" aria-label="Roven Collection home" className="flex items-center gap-[18px] text-umber">
          <Image src="/brand/roven-mark.png" alt="Roven RC logo" width={84} height={56} priority className="block h-14 w-[84px]" />
          <span className="flex flex-col gap-[7px] font-display">
            <span className="text-[40px] leading-none font-bold tracking-[.3em]">ROVEN</span>
            <span className="text-sm leading-none font-bold tracking-[.5em] text-bronze">COLLECTION</span>
          </span>
        </a>

        <nav className="hidden items-center gap-11 text-[13px] font-semibold tracking-[.22em] md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="nl flex items-center gap-2.5 hover:text-bronze">
              {l.dot && <span className="block h-1.5 w-1.5 rounded-full bg-bronze" />}
              {l.label}
            </a>
          ))}
        </nav>

        <a
          href={generalOrderLink}
          className="btn btn-dark flex items-center gap-4 bg-umber px-[22px] py-3.5 font-display text-xl font-bold tracking-[.14em] text-skin"
        >
          WHATSAPP {siteConfig.whatsappDisplay} <ArrowUpRight />
        </a>
      </header>
    </div>
  );
}
