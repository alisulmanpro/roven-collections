import { CashIcon, ChatIcon, ReturnIcon, TruckIcon } from "./icons";

const items = [
  { Icon: CashIcon, title: "Cash on delivery", text: "Check the watch first. Pay when it arrives." },
  { Icon: TruckIcon, title: "All Pakistan", text: "Every city and town, fast and tracked." },
  { Icon: ChatIcon, title: "Confirmed by call", text: "We call or message to confirm every order." },
  { Icon: ReturnIcon, title: "Easy returns", text: "Wrong piece or a fault? We make it right." },
];

export function TrustCards() {
  return (
    <section aria-label="Why shop with us" className="mx-auto max-w-[1280px] px-6 pt-8 sm:px-10">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] overflow-hidden rounded-[22px] border border-line bg-white">
        {items.map(({ Icon, title, text }) => (
          <div key={title} className="flex items-start gap-4 border-r border-line p-6 transition-transform duration-300 last:border-r-0 hover:-translate-y-1">
            <span className="flex size-[46px] flex-none items-center justify-center rounded-[14px] bg-card text-steel"><Icon size={24} /></span>
            <div>
              <h3 className="font-display text-[22px] leading-tight font-bold tracking-[.06em] uppercase">{title}</h3>
              <p className="mt-1 text-[13px] leading-[1.55] text-mute">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
