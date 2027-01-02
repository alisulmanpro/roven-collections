"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { btnCls, btnSolidCls, cardCls, headingCls, labelCls } from "../ui";
import { OrderAlertsCard, type AlertsView } from "./order-alerts-card";

type Cat = { id: number; name: string; slug: string; products: number };
type View = { announcement: string; deliveryNote: string; categories: Cat[]; alerts: AlertsView };
const inputCls = "min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-[#fafafa] px-3.5 py-2.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b] focus:bg-white";
const smBtn = `${btnCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`;
const DEFAULT_ANN = "Cash on delivery all across Pakistan";
const DEFAULT_NOTE = "Delivery charge depends on your location. We will tell you on the call, and it is refundable before shipping.";
const slugOf = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

export function SettingsPanel({ name, view }: { name: string; view: View | null }) {
  const router = useRouter();
  const toast = useToast();
  const { run } = useAdminRequest();
  const [ann, setAnn] = useState(view?.announcement || DEFAULT_ANN);
  const [note, setNote] = useState(view?.deliveryNote || DEFAULT_NOTE);
  const [cats, setCats] = useState<Cat[]>(view?.categories ?? []);
  const [newCat, setNewCat] = useState("");
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);

  const n = pw.length;
  const lvl = n === 0 ? 0 : n < 10 ? 1 : n < 14 ? 2 : 3;
  const hint = n === 0 ? "Leave empty to keep your password." : n < 10 ? `${10 - n} more letters needed.` : n < 14 ? "Good. A longer password is even safer." : "Strong password.";

  async function saveText() {
    if (busy) return;
    setBusy(true);
    const a = await run("/api/v1/admin/settings/announcement", { method: "PUT", body: { value: ann.trim() } });
    const b = a.ok ? await run("/api/v1/admin/settings/delivery_note", { method: "PUT", body: { value: note.trim() } }) : a;
    setBusy(false);
    toast(b.ok ? "Website text saved" : b.message);
  }

  async function savePw() {
    if (n === 0) return toast("Type a new password first");
    if (!cur) return toast("Type your current password too");
    if (n < 10) return toast("Password needs at least 10 letters");
    setBusy(true);
    const r = await run("/api/v1/auth/password", { method: "PUT", body: { currentPassword: cur, newPassword: pw } });
    setBusy(false);
    if (!r.ok) return toast(r.message);
    setCur(""); setPw("");
    toast("Password changed");
  }

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  async function rename(c: Cat, value: string) {
    const v = value.trim();
    if (v === c.name) return;
    if (v.length < 2) { setCats((x) => x.map((k) => (k.id === c.id ? { ...k, name: c.name } : k))); return toast("A category name needs at least 2 letters"); }
    const r = await run(`/api/v1/admin/categories/${c.id}`, { method: "PATCH", body: { name: v } });
    if (!r.ok) { setCats((x) => x.map((k) => (k.id === c.id ? { ...k, name: c.name } : k))); return toast(r.message); }
    setCats((x) => x.map((k) => (k.id === c.id ? { ...k, name: v } : k)));
    toast("Category renamed");
  }
  async function delCat(c: Cat) {
    if (c.products > 0) return toast(`Move the ${c.products} products out of ${c.name} first`);
    const r = await run(`/api/v1/admin/categories/${c.id}`, { method: "DELETE" });
    if (!r.ok) return toast(r.message);
    setCats((x) => x.filter((k) => k.id !== c.id));
    toast("Category deleted");
  }
  async function addCat() {
    const v = newCat.trim();
    if (!v) return toast("Type a category name");
    if (cats.some((c) => c.name.toLowerCase() === v.toLowerCase())) return toast("This category already exists");
    const slug = slugOf(v);
    if (!slug) return toast("Use letters or numbers in the name");
    const r = await run<Cat>("/api/v1/admin/categories", { method: "POST", body: { name: v, slug, sortOrder: cats.length } });
    if (!r.ok) return toast(r.message);
    setCats((x) => [...x, { id: r.data.id, name: r.data.name, slug: r.data.slug, products: 0 }]);
    setNewCat("");
    toast("Category added");
  }

  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-5">
        {view && (
          <section className={cardCls}>
            <h2 className={`${headingCls} mb-3.5 text-2xl`}>Website text</h2>
            <div className={labelCls}>Live preview</div>
            <div className="mt-1.5 mb-[18px] rounded-[10px] bg-[#0b0b0b] px-3.5 py-2.5 text-center text-xs font-medium tracking-[.14em] text-white uppercase">{ann || DEFAULT_ANN}</div>
            <label className={`${labelCls} mb-1.5 block`} htmlFor="s-ann">Top announcement bar</label>
            <input id="s-ann" className={inputCls} value={ann} maxLength={500} onChange={(e) => setAnn(e.target.value)} />
            <label className={`${labelCls} mt-3.5 mb-1.5 block`} htmlFor="s-note">Delivery note on the order form</label>
            <textarea id="s-note" rows={3} className={inputCls} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
            <button type="button" disabled={busy} className={`${btnSolidCls} mt-4`} onClick={saveText}>Save text</button>
          </section>
        )}
        {view && <OrderAlertsCard initial={view.alerts} />}
        <section className={cardCls}>
          <h2 className={`${headingCls} mb-3.5 text-2xl`}>Your account</h2>
          <label className={`${labelCls} mb-1.5 block`} htmlFor="s-name">Name</label>
          <input id="s-name" className={inputCls} value={name} readOnly disabled />
          <label className={`${labelCls} mt-3.5 mb-1.5 block`} htmlFor="s-cur">Current password</label>
          <input id="s-cur" type="password" autoComplete="current-password" className={inputCls} value={cur} onChange={(e) => setCur(e.target.value)} />
          <label className={`${labelCls} mt-3.5 mb-1.5 block`} htmlFor="s-pw">New password</label>
          <input id="s-pw" type="password" autoComplete="new-password" className={inputCls} placeholder="At least 10 letters" value={pw} maxLength={72} onChange={(e) => setPw(e.target.value)} />
          <div className="mt-2.5 flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-[3px] ${i < lvl ? (lvl === 1 ? "bg-[#9a9a9a]" : "bg-[#0b0b0b]") : "bg-[#e0e0e0]"}`} />)}</div>
          <p className="mt-2 text-xs text-[#6e6e6e]">{hint}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" disabled={busy} className={btnSolidCls} onClick={savePw}>Save</button>
            <button type="button" className={btnCls} onClick={logout}>Log out</button>
          </div>
        </section>
      </div>

      {view && (
        <section className={`${cardCls} flex-[1_1_440px]`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className={`${headingCls} text-2xl`}>Categories</h2>
            <span className="text-[13px] text-[#6e6e6e]">{cats.length} categories</span>
          </div>
          <div className="flex flex-col gap-2.5">
            {cats.length === 0 && <p className="text-[13px] text-[#6e6e6e]">No categories yet.</p>}
            {cats.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-2.5">
                <input aria-label="Category name" className={`${inputCls} flex-[1_1_180px]`} value={c.name} maxLength={60} onChange={(e) => setCats((x) => x.map((k) => (k.id === c.id ? { ...k, name: e.target.value } : k)))} onBlur={(e) => rename(c, e.target.value)} />
                <span className="inline-block rounded-full border border-[#e4e4e4] bg-[#e4e4e4] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[.05em]">{c.products} products</span>
                <button type="button" className={smBtn} onClick={() => delCat(c)}>Delete</button>
              </div>
            ))}
          </div>
          <div className="mt-[18px] flex flex-wrap gap-2.5">
            <input aria-label="New category" className={`${inputCls} flex-[1_1_180px] !bg-white`} placeholder="New category" value={newCat} maxLength={60} onChange={(e) => setNewCat(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void addCat(); } }} />
            <button type="button" className={btnSolidCls} onClick={addCat}>Add category</button>
          </div>
          <p className="mt-4 text-xs text-[#6e6e6e]">A category that has products cannot be deleted. Move the products first.</p>
        </section>
      )}
    </div>
  );
}
