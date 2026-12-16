import { AnnouncementBar } from "@/components/announcement-bar";
import { NewsTicker } from "@/components/news-ticker";
import { RevealObserver } from "@/components/reveal-observer";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";

/** Shop layout: header, footer and floating buttons. The admin area does not use it. */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:bg-ink focus:px-4 focus:py-2 focus:text-silver">Skip to content</a>
      <AnnouncementBar />
      <NewsTicker />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <WhatsAppButton />
      <RevealObserver />
    </>
  );
}
