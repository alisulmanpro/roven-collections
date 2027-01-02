import type { Metadata } from "next";
import Link from "next/link";
import { HelpCta, InfoHero, heroBtn } from "@/components/info-page";
import { JsonLd } from "@/components/json-ld";
import { PackageIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about ordering, cash on delivery, delivery charges, tracking and collabs at Roven Collection.",
  alternates: { canonical: "/faq" },
};

type QA = { q: string; a: string; link?: { href: string; label: string } };
const groups: { title: string; items: QA[] }[] = [
  {
    title: "Ordering",
    items: [
      { q: "How do I order?", a: "Open a watch, pick a colour and fill in the order form with your name, phone number, city and address. That is all." },
      { q: "Do I pay online?", a: "No. Payment is cash on delivery. You pay the rider when your watch arrives." },
      { q: "Will you call me?", a: "Yes. We call or message you to confirm every order before we dispatch it. Please keep your phone reachable." },
      { q: "Can I change or cancel my order?", a: "An order is final only after we confirm it with you. Tell us on the confirmation call or on WhatsApp before it is dispatched." },
      { q: "What does \"Price on request\" mean?", a: "We tell you the price when we confirm your order." },
    ],
  },
  {
    title: "Delivery and payment",
    items: [
      { q: "Where do you deliver?", a: "All across Pakistan, to every city and town." },
      { q: "How much is delivery?", a: "The delivery charge depends on your location. We tell you on the call, and it is refundable before shipping." },
      { q: "How long does delivery take?", a: "It depends on your city. We tell you the expected time when we confirm your order." },
      { q: "Can I check the watch before paying?", a: "Yes. Look at the watch first, then pay cash when it arrives." },
      { q: "How do I track my order?", a: "Use your order number (RC-…) and phone number on the tracking page.", link: { href: "/track", label: "Track your order" } },
    ],
  },
  {
    title: "Watches",
    items: [
      { q: "Will the watch look exactly like the photo?", a: "We try to show colours accurately, but screens differ, so the watch may look slightly different in person." },
      { q: "A colour is marked sold out. What now?", a: "Pick another colour, or message us on WhatsApp and ask when it is back." },
    ],
  },
  {
    title: "Working with us",
    items: [
      { q: "I want to collab with Roven. How?", a: "Send us a message on the contact page and choose \"Want to collab\". Tell us about your page or channel and your idea.", link: { href: "/contact", label: "Contact page" } },
      { q: "Do you sell in bulk?", a: "Send us a message on the contact page and choose \"Wholesale or bulk\".", link: { href: "/contact", label: "Contact page" } },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: groups.flatMap((g) => g.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } }))),
      }} />
      <InfoHero crumb="FAQs" eyebrow="Help" first="Questions" accent="answered" intro="Everything about ordering, cash on delivery, delivery charges and tracking. Can't find your answer? Message us.">
        <Link href="/track" className={heroBtn}><PackageIcon size={18} /> Track your order</Link>
      </InfoHero>

      <div className="mx-auto grid max-w-[1280px] gap-8 px-4 pt-10 sm:px-10 sm:pt-14 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="FAQ topics" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:sticky lg:top-28 lg:mx-0 lg:h-fit lg:flex-col lg:overflow-visible lg:px-0">
          {groups.map((g, i) => (
            <a key={g.title} href={`#faq-${i}`} className="shrink-0 rounded-full border border-[#d1d1d1] bg-white px-4 py-2 text-[13px] font-medium whitespace-nowrap transition hover:border-ink lg:rounded-xl">{g.title}</a>
          ))}
        </nav>
        <div className="flex flex-col gap-10">
          {groups.map((g, i) => (
            <section key={g.title} id={`faq-${i}`} className="scroll-mt-28">
              <h2 className="mb-4 font-display text-3xl font-bold uppercase sm:text-4xl">{g.title}</h2>
              <div className="flex flex-col gap-2.5">
                {g.items.map((it) => (
                  <details key={it.q} className="group rounded-2xl border border-line bg-white open:border-ink">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold [&::-webkit-details-marker]:hidden">
                      {it.q}
                      <span aria-hidden="true" className="flex size-8 flex-none items-center justify-center rounded-full bg-card text-lg transition group-open:rotate-45 group-open:bg-ink group-open:text-white">+</span>
                    </summary>
                    <div className="px-5 pb-5 text-[15px] leading-7 text-mute">
                      {it.a}
                      {it.link && <> <Link href={it.link.href} className="font-semibold text-ink underline underline-offset-4">{it.link.label}</Link></>}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <HelpCta />
    </>
  );
}
