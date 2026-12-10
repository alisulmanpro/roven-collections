export function SectionHeading({ eyebrow, first, accent, align = "center" }: { eyebrow?: string; first: string; accent?: string; align?: "center" | "left" }) {
  return (
    <div data-reveal className={align === "center" ? "text-center" : ""}>
      {eyebrow && <div className="text-xs font-medium tracking-[.22em] text-goldd">{eyebrow}</div>}
      <h2 className="mt-2 font-serif text-4xl leading-tight sm:text-5xl">
        {first}{accent && <> <span className="italic text-goldd">{accent}</span></>}
      </h2>
    </div>
  );
}
