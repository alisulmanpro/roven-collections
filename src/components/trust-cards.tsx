import { CashIcon, ChatIcon, ReturnIcon, TruckIcon } from "./icons";

const items = [
  { Icon: CashIcon, title: "Cash on delivery", text: "Pay when your order arrives" },
  { Icon: TruckIcon, title: "Delivery across Pakistan", text: "Sent by courier to your door" },
  { Icon: ChatIcon, title: "Help on WhatsApp", text: "Ask us anything" },
  { Icon: ReturnIcon, title: "Easy returns", text: "If something is wrong with your order" },
];

export function TrustCards() {
  return (
    <section aria-label="Why shop with us" className="mx-auto max-w-[1280px] px-6 pt-10 sm:px-10">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
        {items.map(({ Icon, title, text }, k) => (
          <div key={title} data-reveal style={{ "--d": `${k * 0.07}s` } as React.CSSProperties} className="group rounded-xl bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_28px_-20px_rgba(26,20,16,.5)]">
            <span className="block text-goldd transition-transform duration-300 group-hover:scale-110"><Icon size={22} /></span>
            <h3 className="mt-3 text-sm font-semibold">{title}</h3>
            <p className="mt-0.5 text-[13px] text-mute">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
