import Link from "next/link";

const steps = [
  { n: "01", t: "Choose your watch", d: "Pick a style and colour, then fill in your details." },
  { n: "02", t: "We confirm by call", d: "We call or message you to check the order and delivery." },
  { n: "03", t: "Pay at your door", d: "Look at the watch first. Pay cash when it arrives." },
];

export function PromoBanner() {
  return (
    <section id="how" aria-label="How cash on delivery works" className="mx-auto mt-24 max-w-[1280px] scroll-mt-24 px-4 sm:px-10">
      <div data-reveal className="flex flex-wrap overflow-hidden rounded-[32px] bg-ink text-cream">
        <div className="flex flex-[1_1_420px] flex-col justify-center px-8 py-14 sm:px-14">
          <div className="text-xs font-semibold tracking-[.3em] text-silver uppercase">Cash on delivery</div>
          <h2 className="mt-4 font-display text-6xl leading-[.92] font-bold uppercase sm:text-7xl">Pay on <span className="font-serif font-normal text-silver normal-case italic">delivery</span></h2>
          <p className="mt-5 max-w-[420px] text-base leading-7 text-[#c4c4c4]">Three easy steps. You pay only when the watch is in your hands.</p>
          <Link href="/products" className="mt-7 inline-flex w-fit rounded-full bg-silver px-7 py-4 text-[13px] font-bold tracking-[.22em] text-ink transition hover:-translate-y-0.5 hover:bg-white">SHOP NOW</Link>
        </div>
        <ol className="flex flex-[1_1_420px] flex-col justify-center gap-4 p-8 sm:p-11">
          {steps.map((s) => (
            <li key={s.n} className="flex items-center gap-5 rounded-[20px] border border-cream/15 px-6 py-5 transition-transform duration-300 hover:-translate-y-1">
              <span className="font-display text-5xl leading-none font-extrabold text-transparent" style={{ WebkitTextStroke: "1.5px #d1d1d1" }}>{s.n}</span>
              <div><div className="font-display text-2xl font-bold tracking-[.06em] uppercase">{s.t}</div><div className="mt-0.5 text-sm text-[#a3a3a3]">{s.d}</div></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
