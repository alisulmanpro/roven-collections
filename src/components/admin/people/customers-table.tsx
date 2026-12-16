"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { fmtPhone, telHref } from "@/lib/admin-format";
import type { CustomerRow } from "@/server/admin-people-view";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { btnCls, btnSolidCls, cardCls, headingCls, labelCls, rs } from "../ui";

const th = "whitespace-nowrap border-b border-[#e6e6e6] bg-[#fafafa] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[.08em] text-[#6e6e6e]";
const td = "border-b border-[#efefef] px-4 py-3.5 align-middle";
const smBtn = `${btnCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`;
const seg = (on: boolean) => `min-h-10 cursor-pointer whitespace-nowrap rounded-lg px-4 text-[13px] font-medium transition ${on ? "bg-[#0b0b0b] text-white" : "text-[#4a4a4a] hover:bg-[#ececec]"}`;
type Sort = "name" | "spent" | "orders";

const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
const day = (iso: string | null) => (iso ? new Date(+new Date(iso) + 5 * 36e5).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) : "None");

export function CustomersTable({ rows, role }: { rows: CustomerRow[]; role: "admin" | "developer" | "seo" }) {
  const router = useRouter();
  const toast = useToast();
  const { run } = useAdminRequest();
  const [items, setItems] = useState(rows);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("name");
  const [selId, setSelId] = useState<number | null>(null);
  const [eraseOpen, setEraseOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const canErase = role === "admin";

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    const digits = term.replace(/\D/g, "").replace(/^0/, "");
    const list = items.filter((c) => !term || c.name.toLowerCase().includes(term) || (digits.length >= 3 && c.phone.includes(digits)));
    return [...list].sort((a, b) => (sort === "spent" ? b.spent - a.spent : sort === "orders" ? b.orders - a.orders : a.name.localeCompare(b.name)));
  }, [items, q, sort]);
  const sel = items.find((c) => c.id === selId) ?? null;

  function exportCsv() {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [["Name", "Phone", "Orders", "Spent (Rs)", "Last order"].join(",")];
    for (const c of shown) lines.push([c.name, fmtPhone(c.phone), c.orders, c.spent, day(c.last)].map(esc).join(","));
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "roven-customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function erase() {
    if (!sel || busy) return;
    setBusy(true);
    const r = await run(`/api/v1/admin/customers/${sel.id}`, { method: "DELETE" });
    setBusy(false);
    if (!r.ok) return toast(r.message);
    setItems((cur) => cur.filter((c) => c.id !== sel.id));
    setEraseOpen(false);
    setSelId(null);
    toast("Customer data erased");
    router.refresh();
  }

  return (
    <>
      <div className="mb-[18px] flex flex-wrap items-end gap-3.5">
        <div className="flex-[1_1_300px]">
          <label className={`${labelCls} mb-1.5 block`} htmlFor="c-q">Search</label>
          <input id="c-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or phone" className="min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-white px-3.5 py-2.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b]" />
        </div>
        <div className="inline-flex gap-1 rounded-xl bg-[#ebebeb] p-1" role="group" aria-label="Sort">
          {([["name", "Name"], ["spent", "Most spent"], ["orders", "Most orders"]] as const).map(([k, l]) => <button key={k} type="button" className={seg(sort === k)} onClick={() => setSort(k)}>{l}</button>)}
        </div>
        <button type="button" className={`${btnCls} ml-auto`} onClick={exportCsv} disabled={shown.length === 0}>Export CSV</button>
      </div>

      <section className={`${cardCls} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead><tr><th className={th}>Customer</th><th className={th}>Phone</th><th className={th}>Orders</th><th className={th}>Spent</th><th className={th}>Last order</th><th className={th} /></tr></thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id} className="transition-colors hover:[&>td]:bg-[#f7f7f7]">
                  <td className={td}><div className="flex items-center gap-3"><span className="flex size-[38px] flex-none items-center justify-center rounded-full bg-[#0b0b0b] text-[13px] font-bold text-white">{initials(c.name)}</span><b>{c.name}</b></div></td>
                  <td className={`${td} whitespace-nowrap`}>{telHref(c.phone) ? <a href={telHref(c.phone)!}>{fmtPhone(c.phone)}</a> : fmtPhone(c.phone)}</td>
                  <td className={td}>{c.orders}</td>
                  <td className={`${td} whitespace-nowrap`}>{rs(c.spent)}</td>
                  <td className={`${td} text-[#6e6e6e]`}>{day(c.last)}</td>
                  <td className={`${td} text-right`}><button type="button" className={smBtn} onClick={() => setSelId(c.id)}>Details</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {shown.length === 0 && (
          <div className="p-11 text-center">
            <h2 className={`${headingCls} text-[22px]`}>No customers found</h2>
            <p className="mt-1.5 text-sm text-[#6e6e6e]">{items.length === 0 ? "Customers appear here after their first order." : "Check the name or phone number."}</p>
          </div>
        )}
      </section>

      {sel && (
        <>
          <button type="button" aria-label="Close" className="fixed inset-0 z-40 cursor-default bg-black/45" onClick={() => setSelId(null)} />
          <aside role="dialog" aria-label="Customer details" className="fixed inset-y-0 right-0 z-50 w-[min(440px,100vw)] overflow-auto bg-white p-7 shadow-[-20px_0_60px_rgba(0,0,0,.25)]">
            <div className="mb-[22px] flex items-center justify-between">
              <h2 className={`${headingCls} text-[30px]`}>{sel.name}</h2>
              <button type="button" className={smBtn} onClick={() => setSelId(null)}>Close</button>
            </div>
            <div className={`${cardCls} mb-4 !bg-[#fafafa] !p-[18px] !shadow-none`}>
              <div className={labelCls}>Phone</div>
              <b className="text-base font-semibold">{fmtPhone(sel.phone)}</b>
              {telHref(sel.phone) && <a href={telHref(sel.phone)!} className={`${btnSolidCls} mt-3 w-full`}>Call customer</a>}
            </div>
            <div className="mb-5 flex gap-3">
              <div className={`${cardCls} flex-1 !bg-[#fafafa] !p-4 !shadow-none`}><div className={labelCls}>Orders</div><b className={`${headingCls} text-[28px]`}>{sel.orders}</b></div>
              <div className={`${cardCls} flex-1 !bg-[#fafafa] !p-4 !shadow-none`}><div className={labelCls}>Spent</div><b className={`${headingCls} text-[28px]`}>{rs(sel.spent)}</b></div>
            </div>
            <Link href={`/admin/orders?q=${encodeURIComponent(sel.phone.replace(/^92/, "0"))}`} className={`${btnCls} mb-2.5 w-full`}>See their orders</Link>
            {canErase && <button type="button" className={`${btnCls} w-full !border-dashed`} onClick={() => setEraseOpen(true)}>Erase customer data</button>}
          </aside>
        </>
      )}

      {sel && eraseOpen && (
        <>
          <button type="button" aria-label="Close" className="fixed inset-0 z-[55] cursor-default bg-black/45" onClick={() => setEraseOpen(false)} />
          <div role="dialog" aria-label="Erase customer data" className="fixed top-[140px] left-1/2 z-[60] w-[min(440px,92vw)] -translate-x-1/2 rounded-2xl bg-white p-[26px] shadow-[0_30px_80px_rgba(0,0,0,.35)]">
            <h2 className={`${headingCls} mb-2.5 text-[26px]`}>Erase {sel.name}?</h2>
            <p className="mb-5 text-sm leading-[1.55] text-[#4a4a4a]">Removes the name, phone and address. Order totals stay for your books. This cannot be undone.</p>
            {sel.open > 0 && <div className="mb-4 rounded-[10px] bg-[#f0f0f0] px-3.5 py-3 text-[13px] font-medium">This customer still has an open order. Finish or cancel it first.</div>}
            <div className="flex flex-wrap justify-end gap-2.5">
              <button type="button" className={btnCls} onClick={() => setEraseOpen(false)}>Keep it</button>
              <button type="button" className={btnSolidCls} disabled={sel.open > 0 || busy} onClick={erase}>Erase data</button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
