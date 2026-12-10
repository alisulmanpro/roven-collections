import { WhatsAppIcon } from "./icons";
import { generalChatLink } from "@/lib/whatsapp";

/** Floating chat button. Opens WhatsApp. The phone number is not printed anywhere. */
export function WhatsAppButton() {
  return (
    <a
      href={generalChatLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="wa-pulse fixed right-5 bottom-5 z-50 flex items-center gap-3 bg-ink px-4 py-4 sm:px-5 text-gold shadow-[0_14px_30px_-12px_rgba(0,0,0,.6)] transition-transform duration-300 hover:-translate-y-1 hover:bg-gold hover:text-ink sm:right-8 sm:bottom-8"
    >
      <WhatsAppIcon size={26} />
      <span className="hidden font-display text-xl font-bold tracking-[.14em] sm:inline">WHATSAPP</span>
    </a>
  );
}
