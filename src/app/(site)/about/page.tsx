import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CashIcon, ChatIcon, Check, TruckIcon } from "@/components/icons";
import { HelpCta, InfoCard, InfoHero, InfoSection, Steps, heroBtn, heroBtnGhost } from "@/components/info-page";

export const metadata: Metadata = {
  title: "About us",
  description: "Roven Collection is a small Pakistani watch shop. Handpicked watches, cash on delivery across Pakistan.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <InfoHero crumb="About us" eyebrow="Our story" first="About" accent="Roven" intro="Roven Collection is a small, handpicked watch shop from Punjab, Pakistan. We started with one idea: a good-looking watch should not cost a fortune.">
        <Link href="/products" className={heroBtn}>Shop watches <ArrowUpRight size={14} /></Link>
        <Link href="/contact" className={heroBtnGhost}>Contact us</Link>
      </InfoHero>

      <InfoSection eyebrow="What we stand for" title="Why Roven">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <InfoCard icon={<Check size={24} />} title="Handpicked">We pick every piece ourselves and check it before it is sold.</InfoCard>
          <InfoCard icon={<CashIcon size={24} />} title="Cash on delivery">You pay nothing when you order. Pay the rider when your watch arrives.</InfoCard>
          <InfoCard icon={<ChatIcon size={24} />} title="We call first">Every order is confirmed by call or message before we dispatch it.</InfoCard>
          <InfoCard icon={<TruckIcon size={24} />} title="All of Pakistan">We deliver to every city and town across the country.</InfoCard>
        </div>
      </InfoSection>

      <InfoSection eyebrow="Simple and safe" title="How it works">
        <Steps steps={[
          { title: "Choose", text: "Pick a watch and a colour, then fill in the order form." },
          { title: "We confirm", text: "We call or message you to check the order and your address." },
          { title: "We deliver", text: "Your watch is sent to your door anywhere in Pakistan." },
          { title: "Pay at your door", text: "Look at the watch first. Pay cash when it arrives." },
        ]} />
      </InfoSection>

      <HelpCta title="Want to work with us?" text="Collabs, wholesale or a question: send us a message on the contact page or WhatsApp." />
    </>
  );
}
