export function SectionHeading({ eyebrow, first, accent }: { eyebrow: string; first: string; accent: string }) {
  return (
    <div data-reveal>
      <div className="text-xs font-semibold tracking-[.3em] text-goldd">{eyebrow}</div>
      <h2 className="mt-2.5 font-display text-5xl leading-none font-bold uppercase sm:text-6xl">
        {first} <span className="font-serif font-normal normal-case italic text-goldd">{accent}</span>
      </h2>
    </div>
  );
}
