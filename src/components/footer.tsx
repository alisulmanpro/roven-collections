import { siteConfig } from "@/lib/config";
import { generalOrderLink } from "@/lib/whatsapp";
import { ArrowUpRight } from "./icons";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-cream/10">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-10 px-6 pt-[100px] md:px-10">
        <div className="rv">
          <div className="font-serif text-[clamp(36px,4vw,56px)] leading-[1.1] italic">
            Message us.
            <br />
            <span className="text-gold">We&apos;ll handle the rest.</span>
          </div>
        </div>
        <a href={generalOrderLink} className="rv ln flex flex-col gap-1.5 border-b-2 border-gold pb-2.5">
          <span className="text-[11px] font-medium tracking-[.3em] text-mute">WHATSAPP ORDERS</span>
          <span className="flex items-center gap-4 font-display text-[clamp(40px,5vw,72px)] leading-none font-bold">
            {siteConfig.whatsappDisplay} <ArrowUpRight size={36} />
          </span>
        </a>
      </div>

      <div className="mx-auto flex max-w-[1360px] flex-wrap justify-between gap-4 px-6 pt-12 pb-5 text-[11px] font-medium tracking-[.24em] text-mute md:px-10">
        <span className="flex gap-7">
          <a href="https://instagram.com/" className="ln">INSTAGRAM</a>
          <a href="https://facebook.com/" className="ln">FACEBOOK</a>
          <a href={generalOrderLink} className="ln">WHATSAPP</a>
        </span>
        <span>© 2026 ROVEN COLLECTION</span>
      </div>

      <div
        aria-hidden="true"
        className="rv -mb-[3vw] text-center font-display text-[28vw] leading-[.74] font-extrabold tracking-[.06em] whitespace-nowrap text-gold"
      >
        ROVEN
      </div>
    </footer>
  );
}
