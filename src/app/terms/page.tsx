import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The terms for ordering from Roven Collection.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <PageShell title="Terms of service" updated="December 2026" intro="By using this website and placing an order, you agree to these terms.">
      <section><h2>Orders</h2><p>An order is not final until we confirm it with you by call or message. We may decline or cancel an order, for example if we cannot reach you or the item is out of stock.</p></section>
      <section><h2>Prices</h2><p>Prices are in Pakistani Rupees (PKR). Where a price is shown as &quot;Price on request&quot;, we tell you the price when we confirm your order.</p></section>
      <section><h2>Payment</h2><p>Payment is cash on delivery. You pay the rider when the watch is delivered.</p></section>
      <section><h2>Delivery and returns</h2><p>See our <Link href="/delivery-and-returns">delivery and returns</Link> page.</p></section>
      <section><h2>Product images</h2><p>We try to show colours accurately, but screens differ, so the watch may look slightly different in person.</p></section>
      <section><h2>Use of this website</h2><p>All content on this website belongs to Roven Collection. Please do not copy it without permission.</p></section>
      <section><h2>Contact</h2><p>Questions about these terms? Use our <Link href="/contact">contact page</Link>.</p></section>
    </PageShell>
  );
}
