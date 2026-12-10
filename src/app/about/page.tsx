import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "About us",
  description: "Roven Collection is a small Pakistani watch shop. Handpicked watches, cash on delivery across Pakistan.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <PageShell title="About us" intro="Roven Collection is a small, handpicked watch shop from Punjab, Pakistan.">
      <section><h2>Our story</h2><p>We started Roven Collection with one idea: a good-looking watch should not cost a fortune. We pick every piece ourselves, check it, and sell it directly to you.</p></section>
      <section><h2>How we work</h2><ul><li>You choose a watch and send your details through the order form.</li><li>We call or message you to confirm the order.</li><li>We deliver to your door anywhere in Pakistan and you pay cash on delivery.</li></ul></section>
      <section><h2>Talk to us</h2><p>Questions about a watch? Visit our <Link href="/contact">contact page</Link> or browse <Link href="/products">all watches</Link>.</p></section>
    </PageShell>
  );
}
