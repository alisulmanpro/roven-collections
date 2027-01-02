import Link from "next/link";
import { WhatsAppIcon } from "./icons";
import { generalChatLink } from "@/lib/whatsapp";

const shop = [
  { href: "/products", label: "All watches" },
  { href: "/#categories", label: "Categories" },
  { href: "/#how", label: "How it works" },
];
const help = [
  { href: "/track", label: "Track your order" },
  { href: "/delivery", label: "Delivery" },
  { href: "/faq", label: "FAQs" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About us" },
];
const legal = [
  { href: "/privacy-policy", label: "Privacy policy" },
  { href: "/terms", label: "Terms of service" },
];

function Col({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div className="flex flex-col gap-3 text-sm text-[#c4c4c4]">
      <div className="mb-1.5 text-sm font-semibold text-silver">{title}</div>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="transition-all duration-300 hover:pl-1.5 hover:text-silver">{l.label}</Link>
      ))}
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative mt-24 overflow-hidden rounded-t-3xl bg-ink text-cream">
      {/* Extra bottom space on phones so the floating WhatsApp button never covers the last line. */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 pt-14 pb-28 sm:px-10 sm:pt-16 md:pb-8">
        {/* Phones: brand on top, then two tidy columns. Wider screens: one row. */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))_auto] md:gap-x-10">
          <div className="col-span-2 max-w-[380px] md:col-span-1">
            <div className="font-display text-4xl leading-none font-bold tracking-[.3em] text-pearl">ROVEN</div>
            <div className="mt-2 font-display text-[13px] font-bold tracking-[.5em] text-silver">COLLECTION</div>
            <p className="mt-5 text-sm leading-7 text-[#9f9f9f]">Watches for every wrist. Order online and pay cash on delivery anywhere in Pakistan. We confirm every order by call or message.</p>
          </div>
          <Col title="Shop" links={shop} />
          <Col title="Help" links={help} />
          <Col title="Legal" links={legal} />
          <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
            <div className="mb-1.5 text-sm font-semibold text-silver">Chat with us</div>
            <a href={generalChatLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-silver px-5 py-3 text-sm font-semibold whitespace-nowrap text-ink transition hover:-translate-y-0.5 hover:bg-cream sm:justify-start">
              <WhatsAppIcon size={20} /> Chat on WhatsApp
            </a>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-1.5 border-t border-cream/10 pt-5 text-xs text-[#787878] sm:flex-row sm:justify-between">
          <span>&copy; {new Date().getFullYear()} Roven Collection. All rights reserved.</span>
          <span>Punjab, Pakistan</span>
        </div>
      </div>
    </footer>
  );
}
