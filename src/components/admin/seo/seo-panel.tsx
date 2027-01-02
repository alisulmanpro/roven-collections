"use client";

import { useState } from "react";
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX, seoCheck, type SeoCheck } from "@/lib/seo";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { btnSolidCls, cardCls, headingCls, labelCls } from "../ui";

type Pages = { homeTitle: string; homeDescription: string; productsTitle: string; productsDescription: string; googleVerification: string };
type Row = { id: number; slug: string; name: string; active: boolean; seoTitle: string | null; seoDescription: string | null };

const inputCls = "min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-[#fafafa] px-3.5 py-2.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b] focus:bg-white";
const CHECK_TEXT: Record<SeoCheck, string> = { missing: "Missing", "too-long": "Too long", ok: "Good" };
const CHECK_CLS: Record<SeoCheck, string> = {
  missing: "border-[#d2d2d2] bg-white text-[#6e6e6e]",
  "too-long": "border-[#0b0b0b] bg-white text-[#0b0b0b]",
  ok: "border-[#0b0b0b] bg-[#0b0b0b] text-white",
};

function Count({ text, max }: { text: string; max: number }) {
  const n = text.trim().length;
  return <span className={n > max ? "font-semibold text-[#0b0b0b]" : ""}>{n}/{max}</span>;
}

function Check({ value, max, label }: { value: string | null; max: number; label: string }) {
  const c = seoCheck(value, max);
  return <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[.05em] ${CHECK_CLS[c]}`}>{label}: {CHECK_TEXT[c]}</span>;
}

/** SEO panel: page-level text, Google verification and every product's search title and description. */
export function SeoPanel({ pages: firstPages, products: firstRows, siteUrl }: { pages: Pages; products: Row[]; siteUrl: string }) {
  const toast = useToast();
  const { run } = useAdminRequest();
  const [pages, setPages] = useState(firstPages);
  const [rows, setRows] = useState(firstRows);
  const [busy, setBusy] = useState(false);
  const missing = rows.filter((r) => r.active && (seoCheck(r.seoTitle, SEO_TITLE_MAX) === "missing" || seoCheck(r.seoDescription, SEO_DESCRIPTION_MAX) === "missing")).length;

  const field = (k: keyof Pages) => ({ value: pages[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setPages((p) => ({ ...p, [k]: e.target.value })) });

  async function savePages() {
    if (busy) return;
    setBusy(true);
    const r = await run<{ pages: Pages }>("/api/v1/admin/seo", { method: "PUT", body: pages });
    setBusy(false);
    if (!r.ok) return toast(r.message);
    setPages(r.data.pages);
    toast("Page SEO saved");
  }

  async function saveRow(id: number, seoTitle: string, seoDescription: string) {
    const body = { seoTitle: seoTitle.trim() || null, seoDescription: seoDescription.trim() || null };
    const r = await run(`/api/v1/admin/products/${id}`, { method: "PATCH", body });
    if (!r.ok) return toast(r.message);
    setRows((cur) => cur.map((x) => (x.id === id ? { ...x, ...body } : x)));
    toast("Product SEO saved");
  }

  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="flex min-w-0 flex-[2_1_560px] flex-col gap-5">
        <section className={cardCls}>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <h2 className={`${headingCls} text-2xl`}>Products</h2>
            <span className="text-[13px] text-[#6e6e6e]">{missing === 0 ? "Every live product has SEO text" : `${missing} live products are missing SEO text`}</span>
          </div>
          <p className="mb-4 text-[13px] text-[#4a4a4a]">Empty fields use the automatic text (name, style, price, cash on delivery). Titles up to {SEO_TITLE_MAX} letters and descriptions up to {SEO_DESCRIPTION_MAX} show in full on Google.</p>
          <ul className="flex flex-col gap-3">
            {rows.map((r) => <ProductSeoRow key={r.id} row={r} siteUrl={siteUrl} onSave={saveRow} />)}
            {rows.length === 0 && <li className="text-[13px] text-[#6e6e6e]">No products yet.</li>}
          </ul>
        </section>
      </div>

      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
        <section className={cardCls}>
          <h2 className={`${headingCls} mb-3.5 text-2xl`}>Pages</h2>
          <label className={`${labelCls} mb-1.5 flex justify-between`} htmlFor="seo-ht"><span>Home page title</span><Count text={pages.homeTitle} max={SEO_TITLE_MAX} /></label>
          <input id="seo-ht" className={inputCls} maxLength={70} placeholder="Roven Collection | Watches with cash on delivery in Pakistan" {...field("homeTitle")} />
          <label className={`${labelCls} mt-3.5 mb-1.5 flex justify-between`} htmlFor="seo-hd"><span>Home page description</span><Count text={pages.homeDescription} max={SEO_DESCRIPTION_MAX} /></label>
          <textarea id="seo-hd" rows={3} className={inputCls} maxLength={200} {...field("homeDescription")} />
          <label className={`${labelCls} mt-3.5 mb-1.5 flex justify-between`} htmlFor="seo-pt"><span>All watches title</span><Count text={pages.productsTitle} max={SEO_TITLE_MAX} /></label>
          <input id="seo-pt" className={inputCls} maxLength={70} placeholder="All watches | Roven Collection" {...field("productsTitle")} />
          <label className={`${labelCls} mt-3.5 mb-1.5 flex justify-between`} htmlFor="seo-pd"><span>All watches description</span><Count text={pages.productsDescription} max={SEO_DESCRIPTION_MAX} /></label>
          <textarea id="seo-pd" rows={3} className={inputCls} maxLength={200} {...field("productsDescription")} />
          <label className={`${labelCls} mt-3.5 mb-1.5 block`} htmlFor="seo-gv">Google Search Console code</label>
          <input id="seo-gv" className={inputCls} maxLength={100} placeholder="Only the content=&quot;…&quot; value" {...field("googleVerification")} />
          <p className="mt-1.5 text-xs text-[#6e6e6e]">In Search Console pick &quot;HTML tag&quot; and paste only the code. Leave empty if the site is already verified.</p>
          <button type="button" disabled={busy} className={`${btnSolidCls} mt-4`} onClick={savePages}>Save pages</button>
        </section>
        <section className={cardCls}>
          <h2 className={`${headingCls} mb-2 text-2xl`}>For Google</h2>
          <ul className="space-y-1.5 text-[13px] text-[#4a4a4a]">
            <li><a className="underline underline-offset-4" href="/sitemap.xml" target="_blank" rel="noreferrer">Sitemap</a>: every product and page. Submit {siteUrl}/sitemap.xml in Search Console once.</li>
            <li><a className="underline underline-offset-4" href="/robots.txt" target="_blank" rel="noreferrer">Robots file</a>: the admin panel and API are hidden from search.</li>
            <li>Product pages already send price, stock, photos and breadcrumbs to Google.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

function ProductSeoRow({ row, siteUrl, onSave }: { row: Row; siteUrl: string; onSave: (id: number, t: string, d: string) => Promise<void> }) {
  const [t, setT] = useState(row.seoTitle ?? "");
  const [d, setD] = useState(row.seoDescription ?? "");
  const [saving, setSaving] = useState(false);
  const dirty = t.trim() !== (row.seoTitle ?? "") || d.trim() !== (row.seoDescription ?? "");
  return (
    <li className={`rounded-[12px] border border-[#e6e6e6] bg-[#fafafa] p-3.5 ${row.active ? "" : "opacity-60"}`}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="font-semibold">{row.name}</span>
        {!row.active && <span className="text-xs text-[#6e6e6e]">(hidden from the shop)</span>}
        <span className="ml-auto flex gap-1.5"><Check value={row.seoTitle} max={SEO_TITLE_MAX} label="Title" /><Check value={row.seoDescription} max={SEO_DESCRIPTION_MAX} label="Text" /></span>
      </div>
      <label className={`${labelCls} mb-1 flex justify-between`}><span>Search title</span><Count text={t} max={SEO_TITLE_MAX} /></label>
      <input aria-label={`Search title for ${row.name}`} className={inputCls} maxLength={70} placeholder={`${row.name} | Roven Collection`} value={t} onChange={(e) => setT(e.target.value)} />
      <label className={`${labelCls} mt-2.5 mb-1 flex justify-between`}><span>Search description</span><Count text={d} max={SEO_DESCRIPTION_MAX} /></label>
      <textarea aria-label={`Search description for ${row.name}`} rows={2} className={inputCls} maxLength={160} value={d} onChange={(e) => setD(e.target.value)} />
      <div className="mt-2.5 rounded-[10px] border border-[#e6e6e6] bg-white p-3 text-[13px]">
        <div className="text-xs text-[#6e6e6e]">Google preview</div>
        <div className="truncate text-[15px] font-medium">{t.trim() || `${row.name} | Roven Collection`}</div>
        <div className="truncate text-xs text-[#4a4a4a]">{siteUrl.replace(/^https?:\/\//, "")}/products/{row.slug}</div>
        <div className="line-clamp-2 text-[#4a4a4a]">{d.trim() || "Automatic description with the style, price and cash on delivery."}</div>
      </div>
      {dirty && (
        <button type="button" disabled={saving} className={`${btnSolidCls} mt-2.5 !min-h-[34px] !px-3 !py-1.5 !text-xs`} onClick={async () => { setSaving(true); await onSave(row.id, t, d); setSaving(false); }}>Save</button>
      )}
    </li>
  );
}
