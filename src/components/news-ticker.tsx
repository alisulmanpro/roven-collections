import Link from "next/link";
import { getLiveNews, getPublicSettings } from "@/server/catalog";

const SECONDS = { slow: 55, normal: 30, fast: 14 } as const;

/** Scrolling news under the top bar. Shows nothing when no item is live. Items come from News in the admin panel. */
export async function NewsTicker() {
  const [items, settings] = await Promise.all([getLiveNews(), getPublicSettings()]);
  if (items.length === 0) return null;
  const speed = settings.news_speed && settings.news_speed in SECONDS ? (settings.news_speed as keyof typeof SECONDS) : "normal";
  // One loop is the list repeated until it is wider than any screen, written twice so the loop has no gap.
  // Without the repeats a short list leaves an empty stretch and the bar looks like it starts in the middle.
  const copies = Math.max(1, Math.ceil(20 / items.length));
  const group = (hidden: boolean) =>
    Array.from({ length: copies }, (_, c) =>
      items.map((n) => {
        const skip = hidden || c > 0;
        return (
          <span key={`${hidden ? "b" : "a"}${c}-${n.id}`} aria-hidden={skip || undefined} className="inline-flex items-center gap-8 pr-8">
            <span aria-hidden="true" className="text-[8px] text-silver">◆</span>
            {n.link ? (
              <Link href={n.link} tabIndex={skip ? -1 : undefined} className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">{n.text}</Link>
            ) : (
              <span>{n.text}</span>
            )}
          </span>
        );
      }),
    );
  return (
    <section aria-label="News" className="group overflow-hidden border-b border-ink/10 bg-white py-2 text-xs font-medium tracking-[.06em] text-ink">
      <div className="mq whitespace-nowrap group-hover:[animation-play-state:paused]" style={{ animationDuration: `${SECONDS[speed] * copies}s` }}>
        {group(false)}
        {group(true)}
      </div>
    </section>
  );
}
