import Link from "next/link";
import { WhatsAppIcon } from "./icons";
import { generalChatLink } from "@/lib/whatsapp";

const shop = [
  { href: "/products", label: "All products" },
  { href: "/#categories", label: "Categories" },
  { href: "/#featured", label: "Featured picks" },
];
const help = [
  { href: "/delivery-and-returns", label: "Delivery and returns" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About us" },
];
const legal = [
  { href: "/privacy-policy", label: "Privacy policy" },
  { href: "/terms", label: "Terms of service" },
];

function Col({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div className="flex flex-col gap-3 text-sm text-[#c9c4b8]">
      <div className="mb-1.5 text-xs font-semibold tracking-[.3em] text-gold">{title}</div>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="transition-all duration-300 hover:pl-1.5 hover:text-gold">{l.label}</Link>
      ))}
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-ink text-cream">
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 pt-16 pb-8 sm:px-10">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="max-w-[380px] flex-[1_1_300px]">
            <div className="font-display text-4xl leading-none font-bold tracking-[.3em] text-skin">ROVEN</div>
            <div className="mt-2 font-display text-[13px] font-bold tracking-[.5em] text-gold">COLLECTION</div>
            <p className="mt-5 text-sm leading-7 text-[#a39f95]">Watches for every wrist. Order online and pay cash on delivery anywhere in Pakistan. We confirm every order by call or message.</p>
          </div>
          <Col title="SHOP" links={shop} />
          <Col title="HELP" links={help} />
          <Col title="LEGAL" links={legal} />
          <div className="flex flex-col gap-3">
            <div className="mb-1.5 text-xs font-semibold tracking-[.3em] text-gold">CHAT WITH US</div>
            <a href={generalChatLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 bg-gold px-5 py-3.5 font-display text-xl font-bold tracking-[.12em] text-ink transition hover:-translate-y-0.5 hover:bg-cream">
              <WhatsAppIcon size={22} /> WHATSAPP
            </a>
          </div>
        </div>
        <div className="ol2 mt-14 font-display text-[clamp(90px,19vw,260px)] leading-[.8] font-extrabold tracking-[.05em] whitespace-nowrap" aria-hidden="true">ROVEN</div>
        <div className="mt-6 flex flex-wrap justify-between gap-2.5 border-t border-cream/10 pt-5 text-xs text-[#7d786d]">
          <span>&copy; {new Date().getFullYear()} Roven Collection. All rights reserved.</span>
          <span>EST. PUNJAB &middot; PAKISTAN</span>
        </div>
      </div>
    </footer>
  );
}
