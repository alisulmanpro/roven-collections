import Link from "next/link";

/** The page numbers to show: first, last, and the pages around the current one, with "…" for gaps. */
function numbers(page: number, pages: number): (number | "gap")[] {
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1]! > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

const box = "flex size-11 items-center justify-center rounded-full border text-[13px] font-semibold transition";

/** Page links under a list of watches. Shows nothing when everything fits on one page. */
export function Pagination({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? <Link href={href(page - 1)} aria-label="Previous page" className={`${box} border-[#d1d1d1] bg-white hover:border-ink`}>‹</Link> : <span aria-hidden="true" className={`${box} border-line text-silver`}>‹</span>}
      {numbers(page, pages).map((n, i) =>
        n === "gap" ? (
          <span key={`g${i}`} aria-hidden="true" className="px-1 text-mute">…</span>
        ) : (
          <Link key={n} href={href(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} className={`${box} ${n === page ? "border-ink bg-ink text-white" : "border-[#d1d1d1] bg-white hover:border-ink"}`}>{n}</Link>
        ),
      )}
      {page < pages ? <Link href={href(page + 1)} aria-label="Next page" className={`${box} border-[#d1d1d1] bg-white hover:border-ink`}>›</Link> : <span aria-hidden="true" className={`${box} border-line text-silver`}>›</span>}
    </nav>
  );
}
