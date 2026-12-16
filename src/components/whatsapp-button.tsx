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
      className="wa-pulse fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-full bg-ink px-4 py-4 text-silver shadow-[0_14px_30px_-12px_rgba(0,0,0,.5)] sm:px-5 transition-transform duration-300 hover:-translate-y-1 hover:bg-silver hover:text-ink sm:right-8 sm:bottom-8"
    >
      <WhatsAppIcon size={26} />
      <span className="hidden text-sm font-semibold sm:inline">Chat on WhatsApp</span>
    </a>
  );
}
