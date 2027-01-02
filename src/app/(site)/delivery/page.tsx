import type { Metadata } from "next";
import Link from "next/link";
import { CashIcon, ChatIcon, PackageIcon, TruckIcon } from "@/components/icons";
import { HelpCta, InfoCard, InfoHero, InfoSection, Steps, heroBtn, heroBtnGhost } from "@/components/info-page";
import { DEFAULT_DELIVERY_NOTE } from "@/components/product-order";
import { getPublicSettings } from "@/server/catalog";

export const metadata: Metadata = {
  title: "Delivery",
  description: "Cash on delivery across Pakistan. How Roven Collection confirms, ships and delivers your order, and how to track it.",
  alternates: { canonical: "/delivery" },
};

export default async function Delivery() {
  const note = (await getPublicSettings()).delivery_note?.trim() || DEFAULT_DELIVERY_NOTE;
  return (
    <>
      <InfoHero crumb="Delivery" eyebrow="Shipping and payment" first="Delivery" accent="made simple" intro="Cash on delivery all across Pakistan. We confirm every order with you first, then send it to your door.">
        <Link href="/track" className={heroBtn}><PackageIcon size={18} /> Track your order</Link>
        <Link href="/faq" className={heroBtnGhost}>Read the FAQs</Link>
      </InfoHero>

      <InfoSection eyebrow="From order to door" title="What happens next">
        <Steps steps={[
          { title: "Order placed", text: "You send the order form. You pay nothing now." },
          { title: "Confirmed", text: "We call or message you to confirm. Please keep your phone reachable." },
          { title: "Shipped", text: "We dispatch only after your order is confirmed." },
          { title: "Delivered", text: "Look at the watch first, then pay the rider in cash." },
        ]} />
      </InfoSection>

      <InfoSection eyebrow="Good to know" title="The details">
        <div className="grid gap-3 sm:grid-cols-2">
          <InfoCard icon={<CashIcon size={24} />} title="Payment">Cash on delivery only. You pay the delivery rider when your watch arrives.</InfoCard>
          <InfoCard icon={<TruckIcon size={24} />} title="Delivery charge">{note}</InfoCard>
          <InfoCard icon={<PackageIcon size={24} />} title="Delivery time">It depends on your city, so we tell you the expected time when we confirm your order. You can follow it on the <Link href="/track" className="underline">tracking page</Link>.</InfoCard>
          <InfoCard icon={<ChatIcon size={24} />} title="Changes">Need to change your address or order? Tell us on the confirmation call or on WhatsApp before it is dispatched.</InfoCard>
        </div>
      </InfoSection>

      <HelpCta />
    </>
  );
}
