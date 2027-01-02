"use client";

import { useState, type FormEvent } from "react";
import { Check, CloseIcon, PackageIcon, ReturnIcon, TruckIcon } from "./icons";
import { formatPrice } from "@/lib/products";

type Status = "new" | "confirmed" | "shipped" | "delivered" | "cancelled" | "returned";
type Tracked = {
  orderNo: string;
  status: Status;
  placedAt: string;
  subtotal: number;
  deliveryCharge: number | null;
  total: number | null;
  courier: string | null;
  trackingNo: string | null;
  items: { name: string; colour: string; qty: number }[];
  timeline: { status: Status; at: string }[];
};

/** `doing` is shown while this is the step being worked on, `text` before it starts. */
const STEPS: { status: Status; title: string; text: string; doing: string; icon: React.ReactNode }[] = [
  { status: "new", title: "Order placed", text: "We have your order.", doing: "We have your order.", icon: <PackageIcon size={18} /> },
  { status: "confirmed", title: "Confirmed", text: "We call you to confirm.", doing: "We will call you soon to confirm. Keep your phone reachable.", icon: <Check size={18} /> },
  { status: "shipped", title: "Shipped", text: "Handed to the courier.", doing: "We are getting your watch ready for the courier.", icon: <TruckIcon size={18} /> },
  { status: "delivered", title: "Delivered", text: "You pay cash to the rider.", doing: "On its way to you. Pay cash to the rider when it arrives.", icon: <Check size={18} /> },
];
const ORDER: Status[] = ["new", "confirmed", "shipped", "delivered"];
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
const input = "w-full rounded-lg border border-[#d1d1d1] bg-white px-3.5 py-3 text-[15px] outline-none transition focus:border-steel focus:shadow-[0_0_0_3px_rgba(182,182,182,.25)]";

/** Customer's order tracker: order number + phone → live status from the admin panel, shown as steps. */
export function OrderTracker() {
  const [data, setData] = useState<Tracked | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const orderNo = String(f.get("orderNo") ?? "").trim().toUpperCase();
    const phone = String(f.get("phone") ?? "").trim();
    if (!/^RC-\d{4,9}$/.test(orderNo)) return setError("Type the order number as it was shown to you, e.g. RC-1024.");
    if (!phone) return setError("Type the phone number you ordered with.");
    setPending(true);
    setError("");
    try {
      const res = await fetch(`/api/v1/orders/track?${new URLSearchParams({ orderNo, phone })}`);
      const body = await res.json().catch(() => ({}));
      if (res.ok) setData(body as Tracked);
      else if (res.status === 429) setError("Too many tries. Please wait a little and try again.");
      else { setData(null); setError(body?.error?.message ?? "We could not find an order with these details."); }
    } catch {
      setError("No connection. Please check your internet and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <form onSubmit={submit} noValidate className="flex h-fit flex-col gap-3.5 rounded-2xl bg-card p-6 sm:p-7">
        <h2 className="font-serif text-3xl">Find your order</h2>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Order number
          <input name="orderNo" required placeholder="RC-1024" autoCapitalize="characters" className={input} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">Phone number
          <input name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="03XX XXXXXXX" className={input} />
        </label>
        {error && <p role="alert" className="text-sm font-medium text-[#4f4f4f]">{error}</p>}
        <button type="submit" disabled={pending} className="mt-1 rounded-lg bg-ink px-5 py-3.5 text-sm font-semibold text-paper transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60">
          {pending ? "Looking..." : "Track order"}
        </button>
        <p className="text-[13px] leading-6 text-mute">Your order number was shown after you ordered (RC-…). Use the same phone number.</p>
      </form>

      <div aria-live="polite">
        {data ? <Result d={data} /> : (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#d1d1d1] p-8 text-center text-mute">
            <PackageIcon size={30} />
            <p className="text-sm">Your order&apos;s steps will show here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Result({ d }: { d: Tracked }) {
  const stopped = d.status === "cancelled" || d.status === "returned";
  // The furthest normal step reached (for a cancelled or returned order: the last one before it stopped).
  const reached = Math.max(...d.timeline.map((t) => ORDER.indexOf(t.status)), ORDER.indexOf(d.status), 0);
  const at = (s: Status) => d.timeline.filter((t) => t.status === s).at(-1)?.at;
  const stopAt = stopped ? at(d.status) : undefined;

  return (
    <div className="rounded-2xl border border-line bg-white p-6 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-3xl font-bold tracking-[.04em]">{d.orderNo}</h2>
        <span className="text-[13px] text-mute">Placed {when(d.placedAt)}</span>
      </div>

      <ol className="mt-6">
        {STEPS.map((step, i) => {
          // Reached steps are done; the next one is the step being worked on now.
          const done = i <= reached;
          const current = !stopped && i === reached + 1;
          const upcoming = !done && !current;
          const time = at(step.status);
          const isLast = i === STEPS.length - 1;
          return (
            <li key={step.status} className="relative flex gap-4 pb-7 last:pb-0">
              {!isLast && <span aria-hidden="true" className={`absolute top-10 bottom-0 left-[19px] w-px ${i < reached ? "bg-ink" : "border-l border-dashed border-[#c9c9c9]"}`} />}
              <span
                className={`relative z-10 flex size-10 flex-none items-center justify-center rounded-full ${done ? "bg-ink text-white" : current ? "border-2 border-ink bg-white text-ink" : "border border-dashed border-[#bdbdbd] bg-white text-[#9a9a9a]"}`}
              >
                {current && <span aria-hidden="true" className="absolute -inset-1 animate-[spin_2.4s_linear_infinite] rounded-full border-2 border-transparent border-t-ink" />}
                {done ? <Check size={18} /> : step.icon}
              </span>
              <div className="pt-1.5">
                <div className={`font-semibold ${upcoming ? "text-[#9a9a9a]" : ""}`}>
                  {step.title}
                  {current && <span className="ml-2 rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold tracking-[.1em] text-white uppercase">Now</span>}
                </div>
                <div className={`text-[13px] ${upcoming ? "text-[#a8a8a8]" : "text-mute"}`}>{done && time ? when(time) : current ? step.doing : step.text}</div>
                {step.status === "shipped" && (done || current) && (d.courier || d.trackingNo) && (
                  <div className="mt-1 text-[13px] text-[#363636]">{[d.courier, d.trackingNo && `Tracking no. ${d.trackingNo}`].filter(Boolean).join(" · ")}</div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {stopped && (
        <div role="status" className="mt-6 flex items-center gap-3 rounded-xl bg-card p-4 text-sm">
          <span className="flex size-9 items-center justify-center rounded-full bg-ink text-white">{d.status === "cancelled" ? <CloseIcon size={16} /> : <ReturnIcon size={16} />}</span>
          <span><strong>{d.status === "cancelled" ? "Order cancelled" : "Order returned"}</strong>{stopAt ? ` · ${when(stopAt)}` : ""}. Questions? Message us on WhatsApp.</span>
        </div>
      )}

      <div className="mt-7 border-t border-line pt-5 text-sm">
        <ul className="space-y-1.5">
          {d.items.map((it, k) => <li key={k} className="flex justify-between gap-3"><span>{it.qty} × {it.name} <span className="text-mute">({it.colour})</span></span></li>)}
        </ul>
        <dl className="mt-4 grid grid-cols-2 gap-y-1.5 text-[13px]">
          <dt className="text-mute">Watch total</dt><dd className="text-right">{formatPrice(d.subtotal)}</dd>
          <dt className="text-mute">Delivery</dt><dd className="text-right">{d.deliveryCharge === null ? "Told on the call" : formatPrice(d.deliveryCharge)}</dd>
          <dt className="font-semibold">Pay on delivery</dt><dd className="text-right font-semibold">{d.total === null ? "Told on the call" : formatPrice(d.total)}</dd>
        </dl>
      </div>
    </div>
  );
}
