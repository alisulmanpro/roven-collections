import Link from "next/link";

/** Layout for text pages (about, privacy, terms...). */
export function PageShell({ title, intro, updated, children }: { title: string; intro?: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[860px] px-6 py-14 sm:px-10">
      <nav aria-label="Breadcrumb" className="flex gap-2.5 text-[13px] text-[#8a8478]"><Link className="nl" href="/">Home</Link>/<span className="text-umber">{title}</span></nav>
      <h1 className="mt-6 font-display text-6xl leading-none font-bold uppercase sm:text-7xl">{title}</h1>
      {intro && <p className="mt-5 text-lg leading-8 text-mute">{intro}</p>}
      {updated && <p className="mt-2 text-sm text-[#8a8478]">Last updated: {updated}</p>}
      <div className="mt-10 space-y-8 text-[15px] leading-8 text-[#3b352c] [&_a]:text-goldd [&_a]:underline [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:tracking-[.06em] [&_h2]:text-umber [&_h2]:uppercase [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
        {children}
      </div>
    </div>
  );
}
