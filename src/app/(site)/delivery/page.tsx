import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Delivery",
  description: "Cash on delivery across Pakistan. How we confirm and deliver your order at Roven Collection.",
  alternates: { canonical: "/delivery" },
};

export default function Delivery() {
  return (
    <PageShell title="Delivery" intro="Simple, honest rules so you can order with confidence.">
      <section><h2>Cash on delivery</h2><p>You pay nothing when you order. You pay the delivery rider in cash when your watch arrives.</p></section>
      <section><h2>Order confirmation</h2><p>After you place an order we call or message you to confirm your details. We dispatch only after your order is confirmed. Please keep your phone reachable.</p></section>
      <section><h2>Delivery</h2><p>We deliver all across Pakistan. We tell you the expected delivery time when we confirm your order, because it depends on your location.</p></section>
      <section><h2>Need help?</h2><p>Reach us on our <Link href="/contact">contact page</Link>.</p></section>
    </PageShell>
  );
}
