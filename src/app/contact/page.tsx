import type { Metadata } from "next";
import { WhatsAppIcon } from "@/components/icons";
import { PageShell } from "@/components/page-shell";
import { generalChatLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Contact Roven Collection on WhatsApp for questions about watches, orders and delivery.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <PageShell title="Contact us" intro="We reply to every message. WhatsApp is the fastest way to reach us.">
      <section>
        <h2>Chat on WhatsApp</h2>
        <p>Ask about a watch, check an order or tell us about a problem. Tap the button and WhatsApp opens with a message ready to send.</p>
        <a href={generalChatLink} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-3 bg-ink px-6 py-4 font-display text-xl font-bold tracking-[.14em] !text-gold !no-underline transition hover:-translate-y-0.5 hover:bg-gold hover:!text-ink">
          <WhatsAppIcon size={24} /> CHAT ON WHATSAPP
        </a>
      </section>
      <section><h2>Placing an order</h2><p>Use the order form on any product page. After you submit, we call or message you to confirm before we dispatch.</p></section>
      <section><h2>Where we are</h2><p>Roven Collection, Punjab, Pakistan. We deliver all across Pakistan.</p></section>
    </PageShell>
  );
}
