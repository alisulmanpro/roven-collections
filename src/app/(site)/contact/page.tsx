import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { HelpIcon, PackageIcon, TruckIcon, WhatsAppIcon } from "@/components/icons";
import { InfoHero, heroBtn } from "@/components/info-page";
import { generalChatLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Contact Roven Collection: questions about watches and orders, collabs and wholesale. WhatsApp or the contact form.",
  alternates: { canonical: "/contact" },
};

const quick = [
  { href: "/track", title: "Track your order", text: "See every step of your order.", icon: <PackageIcon size={20} /> },
  { href: "/delivery", title: "Delivery", text: "Cash on delivery across Pakistan.", icon: <TruckIcon size={20} /> },
  { href: "/faq", title: "FAQs", text: "Quick answers to common questions.", icon: <HelpIcon size={20} /> },
];

export default function Contact() {
  return (
    <>
      <InfoHero crumb="Contact us" eyebrow="Get in touch" first="Contact" accent="us" intro="Questions about a watch or an order, a collab idea or a bulk order: send a message and we reply. WhatsApp is the fastest way.">
        <a href={generalChatLink} target="_blank" rel="noopener noreferrer" className={heroBtn}><WhatsAppIcon size={20} /> Chat on WhatsApp</a>
      </InfoHero>

      <section id="support" className="mx-auto grid max-w-[1280px] scroll-mt-24 gap-5 px-4 pt-8 sm:px-10 sm:pt-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <ContactForm />
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-ink p-6 text-paper sm:p-7">
            <div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-xl bg-white/10"><WhatsAppIcon size={22} /></span><h2 className="font-display text-2xl font-bold tracking-[.04em] uppercase">WhatsApp</h2></div>
            <p className="mt-3 text-[14px] leading-6 text-[#c4c4c4]">The quickest reply. Tap the button and WhatsApp opens with a message ready to send.</p>
            <a href={generalChatLink} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2.5 rounded-lg bg-silver px-4 py-3 text-sm font-semibold text-ink transition hover:bg-cream"><WhatsAppIcon size={18} /> Open WhatsApp</a>
          </div>
          {quick.map((q) => (
            <Link key={q.href} href={q.href} className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-5 transition hover:border-ink">
              <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-card text-ink transition group-hover:bg-ink group-hover:text-white">{q.icon}</span>
              <span className="flex-1"><span className="block font-semibold">{q.title}</span><span className="text-[13px] text-mute">{q.text}</span></span>
              <span aria-hidden="true" className="text-steel transition group-hover:translate-x-0.5">›</span>
            </Link>
          ))}
          <div className="rounded-2xl border border-line bg-white p-5 text-[14px] leading-6">
            <div className="font-semibold">Where we are</div>
            <p className="text-mute">Roven Collection, Punjab, Pakistan. We deliver all across Pakistan.</p>
          </div>
        </div>
      </section>
    </>
  );
}
