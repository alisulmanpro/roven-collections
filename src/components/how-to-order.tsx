const steps = [
  { n: "i.", title: "PICK A PIECE", text: "Browse the catalogue and note the number of the watch you like." },
  { n: "ii.", title: "SEND IT ON WHATSAPP", text: "Share your name, city and address. Ask us for live photos anytime." },
  { n: "iii.", title: "PAY AT YOUR DOOR", text: "Cash on delivery, anywhere in Pakistan. No advance." },
];

export function HowToOrder() {
  return (
    <section id="how" className="mx-auto max-w-[1360px] px-6 py-[120px] md:px-10">
      <div className="flex flex-wrap gap-16">
        <div className="rv min-w-0 flex-[1_1_320px]">
          <div className="text-[11px] font-medium tracking-[.3em] text-mute">ORDERING</div>
          <h2 className="mt-4 mb-0 leading-[.95] font-normal">
            <span className="font-serif text-[clamp(44px,5vw,72px)] text-gold italic">No cart.</span>
            <br />
            <span className="font-display text-[clamp(56px,6vw,88px)] font-extrabold">JUST A MESSAGE.</span>
          </h2>
        </div>
        <ol className="m-0 min-w-0 flex-[2_1_600px] list-none border-t border-cream/15 p-0">
          {steps.map((s) => (
            <li
              key={s.n}
              className="step rv grid grid-cols-1 items-baseline gap-3 border-b border-cream/15 py-8 sm:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)] sm:gap-6"
            >
              <span className="font-serif text-[56px] leading-none text-gold italic">{s.n}</span>
              <span className="font-display text-4xl font-bold">{s.title}</span>
              <span className="text-[15px] leading-[1.6] text-soft">{s.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
