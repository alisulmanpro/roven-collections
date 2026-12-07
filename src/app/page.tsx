import { Catalogue } from "@/components/catalogue";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { HowToOrder } from "@/components/how-to-order";
import { Navbar } from "@/components/navbar";
import { Ribbon } from "@/components/ribbon";
import { Spotlight } from "@/components/spotlight";
import { products } from "@/lib/products";

export default function Home() {
  return (
    <div className="overflow-hidden">
      <Navbar />
      <main>
        <Hero />
        <Ribbon />
        <Catalogue products={products} />
        <Spotlight />
        <HowToOrder />
      </main>
      <Footer />
    </div>
  );
}
