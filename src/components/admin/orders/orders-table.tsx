"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { OrderStatus } from "@/generated/prisma/client";
import { fmtPhone, fmtPk, telHref } from "@/lib/admin-format";
import type { OrderRow } from "@/server/admin-orders-view";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { Badge, STATUS_LABEL, btnCls, btnSolidCls, cardCls, headingCls, labelCls, rs } from "../ui";
import { ADVANCE_LABEL, orderPath } from "./status";

const TABS: { key: string; label: string }[] = [
  { key: "all", label: "All" }, { key: "new", label: "New" }, { key: "confirmed", label: "Confirmed" },
  { key: "shipped", label: "Shipped" }, { key: "delivered", label: "Delivered" }, { key: "cancelled", label: "Cancelled" }, { key: "returned", label: "Returned" },
];
const th = "whitespace-nowrap border-b border-[#e6e6e6] bg-[#fafafa] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[.08em] text-[#6e6e6e]";
const td = "border-b border-[#efefef] px-4 py-3.5 align-middle";
const smBtn = `${btnCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`;

type Props = {
  rows: OrderRow[];
  counts: Record<string, number>;
  status?: OrderStatus;
  q: string;
  page: number;
  pages: number;
  total: number;
  canEdit: boolean;
};

export function OrdersTable({ rows, counts, status, q, page, pages, total, canEdit }: Props) {
  const router = useRouter();
  const toast = useToast();
  const { run } = useAdminRequest();
  const [search, setSearch] = useState(q);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const href = (o: { status?: string; q?: string; page?: number }) => {
    const p = new URLSearchParams();
    const s = o.status ?? status;
    if (s && s !== "all") p.set("status", s);
    const qq = o.q ?? q;
    if (qq) p.set("q", qq);
    if (o.page && o.page > 1) p.set("page", String(o.page));
    const str = p.toString();
    return `/admin/orders${str ? `?${str}` : ""}`;
  };

  const allOn = rows.length > 0 && rows.every((r) => sel.has(r.id));
  const open = rows.find((r) => r.id === openId) ?? null;

  function submit(e: FormEvent) {
    e.preventDefault();
    router.push(href({ q: search.trim(), page: 1 }));
  }

  async function setStatusFor(ids: string[], to: OrderStatus, verb: string) {
    if (busy || ids.length === 0) return;
    setBusy(true);
    const res = await run<{ updated: string[]; failed: { orderNo: string; message: string }[] }>("/api/v1/admin/orders", { method: "PATCH", body: { ids, status: to } });
    setBusy(false);
    if (!res.ok) return toast(res.message);
    const { updated, failed } = res.data;
    toast(failed.length ? `${updated.length} ${verb}. ${failed[0].orderNo}: ${failed[0].message}` : ids.length === 1 ? `${ids[0]} is now ${STATUS_LABEL[to].toLowerCase()}` : `${updated.length} orders ${verb}`);
    setSel(new Set());
    if (ids.length === 1) setOpenId(null);
    router.refresh();
  }

  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <>
      <div className="mb-[18px] flex flex-wrap items-end gap-3.5">
        <form onSubmit={submit} role="search" className="flex-[1_1_260px]">
          <label className={`${labelCls} mb-1.5 block`} htmlFor="orders-q">Search orders</label>
          <input id="orders-q" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Order no, name or phone" className="min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-white px-3.5 py-2.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b]" />
        </form>
        <div role="group" aria-label="Status" className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-[#ebebeb] p-1">
          {TABS.filter((t) => t.key !== "returned" || (counts.returned ?? 0) > 0).map((t) => {
            const on = (status ?? "all") === t.key;
            return (
              <Link key={t.key} href={href({ status: t.key, page: 1 })} aria-current={on ? "page" : undefined} className={`min-h-10 whitespace-nowrap rounded-lg px-4 py-2.5 text-[13px] font-medium transition ${on ? "bg-[#0b0b0b] text-white" : "text-[#4a4a4a] hover:bg-[#ececec]"}`}>
                {t.label} <span className="opacity-75">{counts[t.key] ?? 0}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {canEdit && sel.size > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-[#0b0b0b] px-4 py-3 text-white">
          <b className="text-sm font-semibold">{sel.size} selected</b>
          <span className="flex-1" />
          <button type="button" disabled={busy} className={`${smBtn} disabled:opacity-45`} onClick={() => setStatusFor([...sel], "confirmed", "confirmed")}>Confirm</button>
          <button type="button" disabled={busy} className={`${smBtn} disabled:opacity-45`} onClick={() => setStatusFor([...sel], "shipped", "marked shipped")}>Mark shipped</button>
          <button type="button" disabled={busy} className={`${smBtn} disabled:opacity-45`} onClick={() => setStatusFor([...sel], "cancelled", "cancelled")}>Cancel</button>
          <button type="button" className={smBtn} onClick={() => setSel(new Set())}>Clear</button>
        </div>
      )}

      <section className={`${cardCls} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className={`${th} w-12`}>
                  {canEdit && <input type="checkbox" aria-label="Select all" checked={allOn} onChange={() => setSel(allOn ? new Set() : new Set(rows.map((r) => r.id)))} className="size-[18px] accent-[#0b0b0b]" />}
                </th>
                <th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Phone</th><th className={th}>Product</th>
                <th className={`${th} text-right`}>Total</th><th className={th}>Status</th><th className={th} />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="transition hover:bg-[#f7f7f7]">
                  <td className={td}>{canEdit && <input type="checkbox" aria-label={`Select ${r.id}`} checked={sel.has(r.id)} onChange={() => toggle(r.id)} className="size-[18px] accent-[#0b0b0b]" />}</td>
                  <td className={td}>
                    <button type="button" className="text-sm font-semibold underline" onClick={() => setOpenId(r.id)}>{r.id}</button>
                    <div className="text-xs text-[#6e6e6e]">{fmtPk(r.createdAt)}</div>
                  </td>
                  <td className={td}>{r.name}</td>
                  <td className={`${td} whitespace-nowrap`}>{telHref(r.phone) ? <a href={telHref(r.phone)}>{fmtPhone(r.phone)}</a> : fmtPhone(r.phone)}</td>
                  <td className={td}>{r.product}</td>
                  <td className={`${td} whitespace-nowrap text-right`}>{rs(r.total)}</td>
                  <td className={td}><Badge tone={r.status}>{STATUS_LABEL[r.status]}</Badge></td>
                  <td className={`${td} text-right`}><button type="button" className={smBtn} onClick={() => setOpenId(r.id)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="p-12 text-center">
            <div className={`${headingCls} text-[22px]`}>No orders found</div>
            <p className="mb-4 mt-1.5 text-sm text-[#6e6e6e]">Try another status or a different search.</p>
            <Link href="/admin/orders" className={btnCls}>Clear filters</Link>
          </div>
        )}
      </section>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[13px] text-[#6e6e6e]">Showing {rows.length} of {total} orders</span>
        <div className="flex gap-2">
          {page > 1 ? <Link href={href({ page: page - 1 })} className={btnCls}>Previous</Link> : <span className={`${btnCls} cursor-not-allowed opacity-45`}>Previous</span>}
          {page < pages ? <Link href={href({ page: page + 1 })} className={btnSolidCls}>Next</Link> : <span className={`${btnSolidCls} cursor-not-allowed opacity-45`}>Next</span>}
        </div>
      </div>

      {open && (
        <>
          <button type="button" aria-label="Close order" onClick={() => setOpenId(null)} className="fixed inset-0 z-40 cursor-default bg-black/45" />
          <aside role="dialog" aria-label="Order preview" className="fixed inset-y-0 right-0 z-50 w-[min(440px,100vw)] overflow-auto bg-white p-7 shadow-[-20px_0_60px_rgba(0,0,0,.25)]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className={`${headingCls} text-[30px]`}>{open.id}</h2>
              <button type="button" className={smBtn} onClick={() => setOpenId(null)}>Close</button>
            </div>
            <Badge tone={open.status}>{STATUS_LABEL[open.status]}</Badge>
            <p className="mb-5 mt-2 text-[13px] text-[#6e6e6e]">{fmtPk(open.createdAt)} · Cash on delivery</p>
            <div className="mb-4 rounded-[14px] border border-[#e6e6e6] bg-[#fafafa] p-[18px]">
              <div className={labelCls}>Customer</div>
              <b className="text-base font-semibold">{open.name}</b>
              <p className="mb-3 mt-1.5 text-sm leading-normal">{open.address}</p>
              {telHref(open.phone) ? <a href={telHref(open.phone)} className={`${btnSolidCls} w-full`}>Call {fmtPhone(open.phone)}</a> : <span className="text-sm text-[#6e6e6e]">{fmtPhone(open.phone)}</span>}
            </div>
            <div className="mb-5 rounded-[14px] border border-[#e6e6e6] bg-[#fafafa] p-[18px]">
              <div className={`${labelCls} mb-1`}>Item</div>
              <div className="flex justify-between text-sm font-medium"><span>{open.product}{open.colour ? ` · ${open.colour}` : ""}</span><b>{rs(open.total)}</b></div>
            </div>
            {canEdit && open.next && (
              <button type="button" disabled={busy} onClick={() => setStatusFor([open.id], open.next!, "updated")} className={`${btnSolidCls} mb-2.5 w-full disabled:opacity-45`}>{ADVANCE_LABEL[open.status]}</button>
            )}
            <Link href={orderPath(open.id)} className={`${btnCls} w-full`}>Open full order</Link>
          </aside>
        </>
      )}
    </>
  );
}
