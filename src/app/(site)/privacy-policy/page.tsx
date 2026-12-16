import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Roven Collection collects, uses and protects your personal information.",
  alternates: { canonical: "/privacy-policy" },
};

export default function Privacy() {
  return (
    <PageShell title="Privacy policy" updated="December 2026" intro="Your privacy matters to us. This page explains what information we collect and how we use it.">
      <section><h2>Information we collect</h2><p>When you place an order we collect your name, phone number, city, delivery address and the watch you chose. If you message us on WhatsApp, we also see your WhatsApp number and the messages you send.</p></section>
      <section><h2>How we use it</h2><ul><li>To confirm your order by call or message.</li><li>To deliver your watch and handle returns.</li><li>To answer your questions.</li></ul><p>We do not sell your personal information.</p></section>
      <section><h2>Sharing</h2><p>We share your name, phone number and address only with the delivery service that brings your order. We may also share information if the law requires it.</p></section>
      <section><h2>Cookies and advertising</h2><p>This website may use cookies to work properly and to measure visits. We may show advertisements from third-party vendors, including Google. Third-party vendors, including Google, use cookies to serve ads based on your previous visits to this and other websites. You can opt out of personalised advertising at <a href="https://www.google.com/settings/ads" rel="noopener noreferrer" target="_blank">Google Ads Settings</a>.</p></section>
      <section><h2>Data security and retention</h2><p>We keep order details only as long as we need them to deliver your order, handle returns and keep our business records. We take reasonable steps to protect your information.</p></section>
      <section><h2>Your choices</h2><p>You can ask us to correct or delete your information by contacting us through the <Link href="/contact">contact page</Link>.</p></section>
      <section><h2>Changes</h2><p>We may update this policy. The date at the top shows the latest version.</p></section>
    </PageShell>
  );
}
