/** Section title: big condensed capitals, with an optional italic serif word. */
export function SectionHeading({ eyebrow, first, accent, align = "left" }: { eyebrow?: string; first: string; accent?: string; align?: "center" | "left" }) {
  return (
    <div data-reveal className={align === "center" ? "text-center" : ""}>
      {eyebrow && <div className="text-xs font-semibold tracking-[.3em] text-steel uppercase">{eyebrow}</div>}
      <h2 className="mt-2.5 font-display text-5xl leading-none font-bold uppercase sm:text-6xl">
        {first}{accent && <> <span className="font-serif font-normal text-steel normal-case italic">{accent}</span></>}
      </h2>
    </div>
  );
}
