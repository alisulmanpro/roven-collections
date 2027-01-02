"use client";

import { useState } from "react";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { btnCls, btnSolidCls, cardCls, headingCls, labelCls } from "../ui";

export type AlertsView = { on: boolean; numbers: string[]; configured: boolean; webhook?: boolean };
const inputCls = "min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-[#fafafa] px-3.5 py-2.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b] focus:bg-white";

/** Settings card: WhatsApp message to the team when a new order comes in. */
export function OrderAlertsCard({ initial }: { initial: AlertsView }) {
  const toast = useToast();
  const { run } = useAdminRequest();
  const [on, setOn] = useState(initial.on);
  const [numbers, setNumbers] = useState(initial.numbers.join(", "));
  const [busy, setBusy] = useState(false);

  async function save() {
    if (busy) return;
    setBusy(true);
    const r = await run<AlertsView>("/api/v1/admin/notifications", { method: "PUT", body: { on, numbers } });
    setBusy(false);
    if (!r.ok) return toast(r.message);
    setNumbers(r.data.numbers.join(", "));
    toast(r.data.on ? "Order alerts are on" : "Order alerts are off");
  }

  async function test() {
    if (busy) return;
    setBusy(true);
    const r = await run<{ configured: boolean; sent: number; total: number; waiting?: number }>("/api/v1/admin/notifications/test", { method: "POST" });
    setBusy(false);
    if (!r.ok) return toast(r.message);
    if (!r.data.configured) return toast("WhatsApp keys are not set yet");
    if (r.data.total === 0) return toast("Save at least one number first");
    if (r.data.waiting) return toast(`Sent to ${r.data.sent}. ${r.data.waiting} number${r.data.waiting === 1 ? "" : "s"} must first send "hi" to the shop's WhatsApp, then test again`);
    toast(`Test sent to ${r.data.sent} of ${r.data.total} numbers`);
  }

  return (
    <section className={cardCls}>
      <h2 className={`${headingCls} mb-1.5 text-2xl`}>Order alerts</h2>
      <p className="mb-3.5 text-[13px] text-[#4a4a4a]">A WhatsApp message to the team for every new order: order number, items, city and total. No customer phone number or address is sent.</p>
      {initial.configured && initial.webhook && (
        <p className="mb-3.5 text-[13px] text-[#4a4a4a]">Free alerts are on. WhatsApp delivers them for 24 hours after you message the shop&apos;s number, so send it any message (for example &quot;orders&quot;) each day. Alerts that come in after that wait and arrive with your next message.</p>
      )}
      {!initial.configured && (
        <p className="mb-3.5 rounded-[10px] border border-[#e0e0e0] bg-[#f4f4f4] px-3.5 py-2.5 text-[13px] text-[#4a4a4a]">
          WhatsApp keys are not set yet, so no message goes out. Your developer adds them in the hosting settings.
        </p>
      )}
      <label className="mb-3.5 inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
        <input type="checkbox" role="switch" checked={on} onChange={(e) => setOn(e.target.checked)} className="size-4 accent-[#0b0b0b]" />
        Send an alert for every new order
      </label>
      <label className={`${labelCls} mb-1.5 block`} htmlFor="s-alert-numbers">WhatsApp numbers (up to 5, separated by commas)</label>
      <input id="s-alert-numbers" className={inputCls} value={numbers} maxLength={300} placeholder="0300 1234567, 0321 7654321" onChange={(e) => setNumbers(e.target.value)} />
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" disabled={busy} className={btnSolidCls} onClick={save}>Save alerts</button>
        <button type="button" disabled={busy || !initial.configured} className={`${btnCls} disabled:opacity-40`} onClick={test}>Send test message</button>
      </div>
    </section>
  );
}
