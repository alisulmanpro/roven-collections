import type { Metadata } from "next";
import { HelpCta, InfoHero } from "@/components/info-page";
import { OrderTracker } from "@/components/order-tracker";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check where your Roven Collection order is: placed, confirmed, shipped or delivered.",
  alternates: { canonical: "/track" },
};

export default function TrackPage() {
  return (
    <>
      <InfoHero crumb="Track your order" eyebrow="Order status" first="Track" accent="your order" intro="Type your order number and phone number to see every step, from the moment you order to the day it reaches your door." />
      <section className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-10 sm:pt-10">
        <OrderTracker />
      </section>
      <HelpCta />
    </>
  );
}
