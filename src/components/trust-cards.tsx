import { CashIcon, ChatIcon, ReturnIcon, TruckIcon } from "./icons";

const items = [
  { Icon: CashIcon, title: "Cash on delivery", text: "Check the watch first. Pay the rider when it arrives." },
  { Icon: TruckIcon, title: "Delivery across Pakistan", text: "Every city, every town, to your door." },
  { Icon: ChatIcon, title: "Confirmed by a call", text: "We call or message you to confirm every order." },
  { Icon: ReturnIcon, title: "Easy returns", text: "Wrong piece or a fault? We will make it right." },
];

export function TrustCards() {
  return (
    <section aria-label="Why shop with us" className="mx-auto max-w-[1280px] px-6 pt-16 sm:px-10">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
        {items.map(({ Icon, title, text }, k) => (
          <div key={title} data-reveal style={{ "--d": `${k * 0.08}s` } as React.CSSProperties} className="group border border-line bg-white p-7 transition-all duration-400 hover:-translate-y-1.5 hover:border-gold hover:shadow-[0_18px_30px_-22px_rgba(26,20,16,.45)]">
            <div className="flex h-[52px] w-[52px] items-center justify-center bg-sand text-goldd transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"><Icon size={26} /></div>
            <h3 className="mt-5 font-display text-[26px] font-bold tracking-[.06em] uppercase">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-mute">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
