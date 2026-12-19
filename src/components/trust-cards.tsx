import { CashIcon, ChatIcon, TagIcon, TruckIcon } from "./icons";

const items = [
  { Icon: CashIcon, title: "Cash on delivery", text: "Pay when it arrives." },
  { Icon: TruckIcon, title: "All Over Pakistan", text: "Every city and town, fast and tracked." },
  { Icon: ChatIcon, title: "Quick confirmation", text: "We call you once to confirm your address." },
  { Icon: TagIcon, title: "Honest prices", text: "The price you see is the watch price. Delivery charge is told on the call." },
];

/** Four separate tiles under the hero. Two by two on a phone, one row on a big screen. */
export function TrustCards() {
  return (
    <section aria-label="Why shop with us" className="mx-auto max-w-[1280px] px-5 pt-10 sm:px-10">
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map(({ Icon, title, text }) => (
          <li key={title} className="group flex flex-col gap-4 rounded-[22px] border border-line bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-ink sm:p-7">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-ink text-white transition group-hover:scale-105 sm:size-14"><Icon size={26} /></span>
            <div>
              <h3 className="font-display text-xl leading-tight font-bold tracking-[.06em] uppercase sm:text-2xl">{title}</h3>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-mute sm:text-sm">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
