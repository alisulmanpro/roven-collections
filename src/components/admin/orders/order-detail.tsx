"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { OrderStatus } from "@/generated/prisma/client";
import { fmtMonth, fmtPhone, fmtPk, telHref } from "@/lib/admin-format";
import type { OrderDetail } from "@/server/admin-orders-view";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { Badge, STATUS_LABEL, btnCls, btnSolidCls, cardCls, headingCls, labelCls, rs } from "../ui";
import { ADVANCE_LABEL, HISTORY_TEXT } from "./status";

const STEPS: OrderStatus[] = ["new", "confirmed", "shipped", "delivered"];
const field = "min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-[#fafafa] px-3.5 py-2.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b] focus:bg-white disabled:cursor-not-allowed disabled:opacity-60";
const th = "whitespace-nowrap border-b border-[#e6e6e6] bg-[#fafafa] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[.08em] text-[#6e6e6e]";
const td = "border-b border-[#efefef] px-4 py-3.5 align-middle";
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

export function OrderDetailView({ o, canEdit, canSeePrivate }: { o: OrderDetail; canEdit: boolean; canSeePrivate: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const { run } = useAdminRequest();
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState<"cancelled" | "returned" | null>(null);
  const [charge, setCharge] = useState(o.deliveryCharge === null ? "" : String(o.deliveryCharge));
  const [courier, setCourier] = useState(o.courier);
  const [tracking, setTracking] = useState(o.trackingNo);
  const [note, setNote] = useState(o.adminNote);
  const [copied, setCopied] = useState(false);

  const chargeNum = parseInt(charge, 10) || 0;
  const total = o.subtotal + chargeNum;
  const chargeDirty = chargeNum !== (o.deliveryCharge ?? 0);
  const shipDirty = courier.trim() !== o.courier || tracking.trim() !== o.trackingNo;
  const noteDirty = note.trim() !== o.adminNote;
  const stepIndex = STEPS.indexOf(o.status);

  async function patch(body: Record<string, unknown>, done: string) {
    if (busy) return false;
    setBusy(true);
    const res = await run(`/api/v1/admin/orders/${o.id}`, { method: "PATCH", body });
    setBusy(false);
    if (!res.ok) { toast(res.message); return false; }
    toast(done);
    router.refresh();
    return true;
  }

  async function copyPhone() {
    await navigator.clipboard?.writeText(o.customer.phone).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const mapsHref = o.ship.mapsLink ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${o.ship.address}, ${o.ship.city}`)}`;
  const call = telHref(o.customer.phone);

  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-5">
        <section className={cardCls}>
          <div className="mb-[22px] flex flex-wrap items-center justify-between gap-3">
            <h2 className={`${headingCls} text-[26px]`}>Order status</h2>
            <Badge tone={o.status}>{STATUS_LABEL[o.status]}</Badge>
          </div>
          <div className="mb-[26px] flex flex-wrap gap-2">
            {STEPS.map((s, i) => {
              const done = stepIndex >= 0 && (i < stepIndex || (i === stepIndex && s === "delivered"));
              const cur = i === stepIndex && !done;
              return (
                <div key={s} className={`flex flex-[1_1_110px] flex-col items-center gap-2 text-center text-[11px] font-semibold uppercase tracking-[.06em] ${done || cur ? "text-[#0b0b0b]" : "text-[#8a8a8a]"}`}>
                  <span className={`flex size-[34px] items-center justify-center rounded-full border-2 text-[13px] transition ${done ? "border-[#0b0b0b] bg-[#0b0b0b] text-white" : cur ? "border-[#0b0b0b] bg-white shadow-[0_0_0_4px_#e0e0e0]" : "border-[#cfcfcf] bg-white"}`}>{i + 1}</span>
                  {STATUS_LABEL[s]}
                </div>
              );
            })}
          </div>
          {canEdit && (
            <div className="flex flex-wrap gap-3">
              {o.next && <button type="button" disabled={busy} onClick={() => patch({ status: o.next }, `Order is now ${STATUS_LABEL[o.next!].toLowerCase()}`)} className={`${btnSolidCls} disabled:opacity-45`}>{ADVANCE_LABEL[o.status]}</button>}
              {o.canCancel && <button type="button" onClick={() => setAsk("cancelled")} className={btnCls}>Cancel order</button>}
              {o.canReturn && <button type="button" onClick={() => setAsk("returned")} className={btnCls}>Mark as returned</button>}
            </div>
          )}
        </section>

        <section className={`${cardCls} !px-0 !pb-0`}>
          <h2 className={`${headingCls} px-[22px] pb-3.5 text-2xl`}>Items</h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead><tr><th className={th}>Product</th><th className={th}>Colour</th><th className={th}>Qty</th><th className={`${th} text-right`}>Price</th></tr></thead>
              <tbody>
                {o.items.map((i) => (
                  <tr key={i.id}><td className={td}><b>{i.name}</b></td><td className={td}>{i.colour}</td><td className={td}>{i.qty}</td><td className={`${td} text-right`}>{i.unitPrice === null ? "On request" : rs(i.unitPrice * i.qty)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col items-end gap-3 rounded-b-[14px] bg-[#fafafa] p-[22px]">
            <div className="flex gap-12 text-sm"><span className="text-[#6e6e6e]">Subtotal</span><span>{rs(o.subtotal)}</span></div>
            <div className="flex flex-wrap items-center justify-end gap-4 text-sm">
              <label htmlFor="dc" className="text-[#6e6e6e]">Delivery charge (Rs)</label>
              <input id="dc" inputMode="numeric" value={charge} disabled={!canEdit} onChange={(e) => setCharge(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))} className={`${field} !w-[120px] !bg-white text-right`} />
              {canEdit && chargeDirty && <button type="button" disabled={busy} onClick={() => patch({ deliveryCharge: chargeNum }, "Delivery charge saved")} className={`${btnSolidCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`}>Save</button>}
            </div>
            <div className="flex gap-12 border-t border-[#d8d8d8] pt-3.5 text-xl font-semibold"><span>Total to collect</span><span>{rs(total)}</span></div>
            <p className="m-0 text-xs text-[#6e6e6e]">Told to the customer on the phone. Refundable before shipping.</p>
          </div>
        </section>

        <section className={cardCls}>
          <h2 className={`${headingCls} mb-[18px] text-2xl`}>History</h2>
          <div className="flex flex-col">
            {o.history.map((h, i) => (
              <div key={h.id} className="flex gap-4 pb-[18px]">
                <div className="flex flex-col items-center">
                  <span className="mt-1 size-3 flex-none rounded-full bg-[#0b0b0b]" />
                  {i < o.history.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-[#e0e0e0]" />}
                </div>
                <div>
                  <div className="text-sm font-medium">{h.note ? `${HISTORY_TEXT[h.to]}: ${h.note}` : HISTORY_TEXT[h.to]}</div>
                  <div className="mt-0.5 text-xs text-[#6e6e6e]">{fmtPk(h.at)} · {h.who}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
        <section className={cardCls}>
          <h2 className={`${headingCls} mb-3.5 text-2xl`}>Customer</h2>
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-[#0b0b0b] text-[15px] font-bold text-white">{canSeePrivate ? initials(o.customer.name) : "?"}</span>
            <div>
              <b className="text-base font-semibold">{o.customer.name}</b>
              <div className="text-xs text-[#6e6e6e]">Customer since {fmtMonth(o.customer.since)}</div>
            </div>
          </div>
          {call ? <a href={call} className={`${btnSolidCls} mb-2 mt-4 w-full`}>Call {fmtPhone(o.customer.phone)}</a> : <p className="my-4 text-sm">{fmtPhone(o.customer.phone)}</p>}
          {canSeePrivate && <button type="button" className={`${btnCls} w-full`} onClick={copyPhone}>{copied ? "Copied" : "Copy phone number"}</button>}
          <div className="my-[18px] h-px bg-[#ececec]" />
          <div className={`${labelCls} mb-1.5`}>Delivery address</div>
          <p className="mb-3 text-sm leading-[1.55]">{o.ship.address}<br />{o.ship.city}</p>
          {canSeePrivate && (
            <>
              <a href={mapsHref} target="_blank" rel="noopener noreferrer" className={`${btnCls} w-full`}>Open location in Maps</a>
              <p className="mt-2.5 text-xs text-[#6e6e6e]">{o.ship.hasGps || o.ship.mapsLink ? "Location sent by the customer (GPS)" : "No GPS from the customer. This searches the address."}</p>
            </>
          )}
          {o.customer.earlier > 0 && <Link href="/admin/customers" className="mt-3 inline-block text-[13px] font-semibold">{o.customer.earlier} earlier {o.customer.earlier === 1 ? "order" : "orders"}</Link>}
        </section>

        <section className={cardCls}>
          <h2 className={`${headingCls} mb-3.5 text-2xl`}>Shipping</h2>
          <label className={`${labelCls} mb-1.5 block`} htmlFor="courier">Courier</label>
          <input id="courier" className={field} placeholder="Courier name" value={courier} disabled={!canEdit} maxLength={60} onChange={(e) => setCourier(e.target.value)} />
          <label className={`${labelCls} mb-1.5 mt-3.5 block`} htmlFor="tracking">Tracking number</label>
          <input id="tracking" className={field} placeholder="Tracking number" value={tracking} disabled={!canEdit} maxLength={80} onChange={(e) => setTracking(e.target.value)} />
          {canEdit && shipDirty && <button type="button" disabled={busy} className={`${btnSolidCls} mt-3 w-full disabled:opacity-45`} onClick={() => patch({ courier: courier.trim() || null, trackingNo: tracking.trim() || null }, "Shipping saved")}>Save shipping</button>}
        </section>

        <section className={cardCls}>
          <h2 className={`${headingCls} mb-3.5 text-2xl`}>Private note</h2>
          <textarea className={field} rows={4} placeholder="Only the team sees this" value={note} disabled={!canEdit} maxLength={1000} onChange={(e) => setNote(e.target.value)} />
          {canEdit && <button type="button" disabled={busy || !noteDirty} className={`${btnSolidCls} mt-3 w-full disabled:opacity-45`} onClick={() => patch({ adminNote: note.trim() || null }, "Note saved")}>Save note</button>}
        </section>
      </div>

      {ask && (
        <>
          <button type="button" aria-label="Close" onClick={() => setAsk(null)} className="fixed inset-0 z-40 cursor-default bg-black/45" />
          <div role="dialog" aria-label={ask === "cancelled" ? "Cancel this order?" : "Mark as returned?"} className="fixed left-1/2 top-[140px] z-50 w-[min(440px,92vw)] -translate-x-1/2 rounded-2xl bg-white p-[26px] shadow-[0_30px_80px_rgba(0,0,0,.35)]">
            <h2 className={`${headingCls} mb-2.5 text-[26px]`}>{ask === "cancelled" ? "Cancel this order?" : "Mark as returned?"}</h2>
            <p className="mb-[22px] text-sm leading-[1.55] text-[#4a4a4a]">
              {ask === "cancelled" ? "Stock goes back to the shelf and the customer is not charged. A cancelled order cannot be reopened." : "Stock goes back to the shelf. A returned order cannot be changed again."}
            </p>
            <div className="flex flex-wrap justify-end gap-2.5">
              <button type="button" className={btnCls} onClick={() => setAsk(null)}>Keep it</button>
              <button type="button" disabled={busy} className={`${btnSolidCls} disabled:opacity-45`} onClick={async () => { const to = ask; if (await patch({ status: to }, to === "cancelled" ? "Order cancelled" : "Order marked as returned")) setAsk(null); }}>
                {ask === "cancelled" ? "Yes, cancel order" : "Yes, mark as returned"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
