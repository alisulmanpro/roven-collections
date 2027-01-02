"use client";

import { useState } from "react";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { btnCls, cardCls, headingCls, labelCls } from "../ui";

type Health = {
  database: { ok: boolean; ms: number | null };
  counts: { products: number; orders: number; testOrders: number; customers: number; newOrders: number } | null;
  env: { name: string; need: string; note: string; set: boolean }[];
  warnings: string[];
  build: { commit: string | null; env: string; node: string };
  whatsapp: boolean;
};
type AuditRow = { id: number; at: string; who: string; action: string; table: string; row: string | null };
type AuditPage = { items: AuditRow[]; next: number | null };

const smBtn = `${btnCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`;
const CACHE: { tag: string; label: string }[] = [
  { tag: "products", label: "Products" },
  { tag: "categories", label: "Categories" },
  { tag: "settings", label: "Settings" },
  { tag: "news", label: "News bar" },
];
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-[12px] border border-[#e6e6e6] bg-[#fafafa] px-3.5 py-3">
      <div className={labelCls}>{label}</div>
      <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
    </div>
  );
}

/** Developer panel: site health, which settings are set, cache refresh and the audit log. */
export function DevPanel({ health: firstHealth, audit: firstAudit }: { health: Health; audit: AuditPage }) {
  const toast = useToast();
  const { run } = useAdminRequest();
  const [health, setHealth] = useState(firstHealth);
  const [audit, setAudit] = useState(firstAudit);
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState(false);

  async function recheck() {
    setBusy(true);
    const r = await run<Health>("/api/v1/admin/dev/health");
    setBusy(false);
    if (!r.ok) return toast(r.message);
    setHealth(r.data);
    toast("Checked again");
  }

  async function clearCache(tag: string, label: string) {
    setBusy(true);
    const r = await run("/api/v1/admin/dev/cache", { method: "POST", body: { tag } });
    setBusy(false);
    toast(r.ok ? `${label}: the website now reads fresh data` : r.message);
  }

  async function loadAudit(more: boolean) {
    const p = new URLSearchParams();
    const f = filter.trim().toLowerCase();
    if (f) p.set("action", f);
    if (more && audit.next) p.set("before", String(audit.next));
    const r = await run<AuditPage>(`/api/v1/admin/dev/audit?${p}`);
    if (!r.ok) return toast(r.message);
    setAudit(more ? { items: [...audit.items, ...r.data.items], next: r.data.next } : r.data);
  }

  return (
    <div className="flex flex-col gap-5">
      {health.warnings.length > 0 && (
        <section role="alert" className={`${cardCls} border-[#0b0b0b]`}>
          <h2 className={`${headingCls} mb-2 text-xl`}>Needs attention</h2>
          <ul className="list-disc space-y-1 pl-5 text-[13px]">{health.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        </section>
      )}

      <div className="flex flex-wrap items-start gap-5">
        <section className={`${cardCls} flex-[2_1_520px]`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className={`${headingCls} text-2xl`}>Health</h2>
            <button type="button" disabled={busy} className={smBtn} onClick={recheck}>Check again</button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Database" value={health.database.ok ? `Up · ${health.database.ms} ms` : "Down"} />
            <Stat label="WhatsApp alerts" value={health.whatsapp ? "Keys set" : "No keys"} />
            <Stat label="Version" value={health.build.commit ?? "local"} />
            {health.counts && (
              <>
                <Stat label="Live products" value={health.counts.products} />
                <Stat label="Orders" value={health.counts.orders} />
                <Stat label="New orders waiting" value={health.counts.newOrders} />
                <Stat label="Customers" value={health.counts.customers} />
                <Stat label="Test orders" value={health.counts.testOrders} />
              </>
            )}
          </div>
          <p className="mt-3 text-xs text-[#6e6e6e]">Running on {health.build.env}, Node {health.build.node}.</p>
        </section>

        <section className={`${cardCls} flex-[1_1_320px]`}>
          <h2 className={`${headingCls} mb-1.5 text-2xl`}>Refresh website data</h2>
          <p className="mb-3.5 text-[13px] text-[#4a4a4a]">Saving in the admin panel already refreshes the website. Use these only if a change does not show.</p>
          <div className="flex flex-wrap gap-2">
            {CACHE.map((c) => <button key={c.tag} type="button" disabled={busy} className={smBtn} onClick={() => clearCache(c.tag, c.label)}>{c.label}</button>)}
          </div>
        </section>
      </div>

      <section className={cardCls}>
        <h2 className={`${headingCls} mb-1.5 text-2xl`}>Settings on the host</h2>
        <p className="mb-3.5 text-[13px] text-[#4a4a4a]">Only whether each one is set. Values are never shown here.</p>
        <ul className="divide-y divide-[#eee] text-[13px]">
          {health.env.map((e) => (
            <li key={e.name} className="flex flex-wrap items-center gap-2 py-2">
              <code className="font-mono text-xs">{e.name}</code>
              <span className="text-[#6e6e6e]">{e.note}</span>
              <span className={`ml-auto rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase ${e.set ? "border-[#0b0b0b] bg-[#0b0b0b] text-white" : "border-[#d2d2d2] bg-white text-[#6e6e6e]"}`}>{e.set ? "Set" : e.need === "required" ? "Missing" : "Not set"}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={cardCls}>
        <div className="mb-3.5 flex flex-wrap items-center gap-2">
          <h2 className={`${headingCls} mr-auto text-2xl`}>Audit log</h2>
          <input aria-label="Filter by action" placeholder="e.g. product or order" value={filter} onChange={(e) => setFilter(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void loadAudit(false); }} className="min-h-[34px] rounded-[8px] border border-[#d2d2d2] bg-white px-2.5 text-xs" />
          <button type="button" className={smBtn} onClick={() => loadAudit(false)}>Filter</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead><tr className="border-b border-[#e6e6e6] text-[11px] uppercase tracking-[.06em] text-[#6e6e6e]"><th className="py-2 pr-3 font-semibold">When</th><th className="py-2 pr-3 font-semibold">Who</th><th className="py-2 pr-3 font-semibold">What</th><th className="py-2 font-semibold">Item</th></tr></thead>
            <tbody>
              {audit.items.map((a) => (
                <tr key={a.id} className="border-b border-[#f0f0f0]">
                  <td className="py-2 pr-3 whitespace-nowrap text-[#4a4a4a]">{when(a.at)}</td>
                  <td className="py-2 pr-3">{a.who}</td>
                  <td className="py-2 pr-3"><code className="font-mono text-xs">{a.action}</code></td>
                  <td className="py-2 text-[#4a4a4a]">{a.table}{a.row ? ` #${a.row}` : ""}</td>
                </tr>
              ))}
              {audit.items.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-[#6e6e6e]">Nothing recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
        {audit.next && <button type="button" className={`${smBtn} mt-3`} onClick={() => loadAudit(true)}>Show older</button>}
      </section>
    </div>
  );
}
