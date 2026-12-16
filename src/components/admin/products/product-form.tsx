"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { LuX } from "react-icons/lu";
import { joinTags, MAX_TAGS, MAX_TAG_LENGTH, splitTags } from "@/lib/tags";
import type { ProductEditData } from "@/server/admin-products-view";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { btnCls, btnSolidCls, cardCls, headingCls, labelCls } from "../ui";
import { ProductPreview } from "./product-preview";

type Role = "admin" | "seo" | "developer";
type Photo = { key: string; id?: number; url: string; file?: File };
type Colour = { key: string; id?: number; name: string; hex: string; stock: number };
type Props = { mode: "new" | "edit"; product?: ProductEditData; categories: { id: number; name: string }[]; role: Role };

const ALL_TABS = ["Details", "Photos", "Colours", "SEO"] as const;
const MAX_PHOTOS = 8;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const inputCls = "min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-[#fafafa] px-3.5 py-2.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b] focus:bg-white disabled:cursor-not-allowed disabled:opacity-60";
const smBtn = `${btnCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`;
const digits = (v: string) => v.replace(/[^0-9]/g, "");
const toInt = (v: string) => (v ? parseInt(v, 10) : null);
const slugOf = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
let seq = 0;
const key = () => `k${++seq}`;

const fromProduct = (p?: ProductEditData) => ({
  photos: (p?.images ?? []).map<Photo>((i) => ({ key: key(), id: i.id, url: i.url })),
  colours: (p?.colours ?? []).map<Colour>((c) => ({ key: key(), id: c.id, name: c.name, hex: c.hex ?? "#9a9a9a", stock: c.stock })),
});

/** Maps the chosen category to the product's gender, which the website still uses for search. */
const genderFor = (categoryName: string | undefined, fallback: string) => {
  const n = (categoryName ?? "").toLowerCase();
  return n.includes("women") ? "women" : n.includes("unisex") ? "unisex" : /\bmen\b/.test(n) ? "men" : fallback;
};

function Field({ label, id, children, hint, required }: { label: string; id: string; children: React.ReactNode; hint?: string; required?: boolean }) {
  return (
    <div className="min-w-0 flex-[1_1_220px]">
      <label className={`${labelCls} mb-1.5 block`} htmlFor={id}>{label}{required && <span className="ml-0.5 text-[#d00000]" aria-hidden="true">*</span>}</label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-[#6e6e6e]">{hint}</p>}
    </div>
  );
}

export function ProductForm({ mode, product, categories, role }: Props) {
  const router = useRouter();
  const toast = useToast();
  const { run } = useAdminRequest();
  const lockMain = role !== "admin";
  const lockAll = role === "developer";
  const base = product;
  const init = fromProduct(product);

  const TABS = ALL_TABS.filter((t) => t !== "SEO" || role !== "developer");
  const [tab, setTab] = useState<(typeof ALL_TABS)[number]>(role === "seo" ? "SEO" : "Details");
  const [name, setName] = useState(product?.name ?? "");
  const [kind, setKind] = useState(product?.kind ?? "");
  const [categoryId, setCategoryId] = useState<number | null>(product?.categoryId ?? null);
  const [desc, setDesc] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [oldPrice, setOldPrice] = useState(product?.oldPrice?.toString() ?? "");
  const [costPrice, setCostPrice] = useState(product?.costPrice?.toString() ?? "");
  const [tags, setTags] = useState<string[]>(splitTags(product?.tag));
  const [tagText, setTagText] = useState("");
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [dropOver, setDropOver] = useState(false);
  const [active, setActive] = useState(product?.active ?? true);
  const [seoTitle, setSeoTitle] = useState(product?.seoTitle ?? "");
  const [seoDesc, setSeoDesc] = useState(product?.seoDescription ?? "");
  const [photos, setPhotos] = useState<Photo[]>(init.photos);
  const [colours, setColours] = useState<Colour[]>(init.colours);
  const [newColour, setNewColour] = useState("");
  const [delOpen, setDelOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const priceN = toInt(price);
  const oldN = toInt(oldPrice);
  const off = priceN !== null && oldN !== null && oldN > priceN ? Math.round((1 - priceN / oldN) * 100) : 0;
  const setDiscount = (text: string) => {
    const pct = parseInt(digits(text), 10);
    if (!pct || priceN === null) return setOldPrice("");
    setOldPrice(String(Math.round(priceN / (1 - Math.min(pct, 90) / 100))));
  };
  function addTag(raw: string) {
    const parts = raw.split(",").map((t) => t.trim().toUpperCase().slice(0, MAX_TAG_LENGTH)).filter(Boolean);
    if (!parts.length) return setTagText("");
    const next = [...tags];
    for (const t of parts) {
      if (next.length >= MAX_TAGS) { toast(`Up to ${MAX_TAGS} tags`); break; }
      if (!next.includes(t)) next.push(t);
    }
    setTags(next);
    setTagText("");
  }
  const totalStock = colours.reduce((a, c) => a + c.stock, 0);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...photos];
    for (const f of Array.from(list)) {
      if (next.length >= MAX_PHOTOS) { toast(`Up to ${MAX_PHOTOS} photos`); break; }
      if (!TYPES.includes(f.type)) { toast(`${f.name}: use JPG, PNG or WebP`); continue; }
      if (f.size > 2 * 1024 * 1024) { toast(`${f.name} is over 2 MB`); continue; }
      next.push({ key: key(), url: URL.createObjectURL(f), file: f });
    }
    setPhotos(next);
    if (fileRef.current) fileRef.current.value = "";
  }
  const dropPhoto = (e: React.DragEvent, targetKey?: string) => {
    e.preventDefault();
    setDropOver(false);
    if (role !== "admin") return;
    if (dragKey && targetKey) {
      setPhotos((cur) => {
        const from = cur.findIndex((p) => p.key === dragKey);
        const to = cur.findIndex((p) => p.key === targetKey);
        if (from < 0 || to < 0 || from === to) return cur;
        const a = [...cur];
        a.splice(to, 0, a.splice(from, 1)[0]!);
        return a;
      });
      setDragKey(null);
    } else if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };
  const movePhoto = (i: number, d: number) => setPhotos((cur) => {
    const j = i + d;
    if (j < 0 || j >= cur.length) return cur;
    const a = [...cur];
    [a[i], a[j]] = [a[j], a[i]];
    return a;
  });
  const setStock = (k: string, d: number) => setColours((cur) => cur.map((c) => (c.key === k ? { ...c, stock: Math.max(0, c.stock + d) } : c)));
  function addColour() {
    const n = newColour.trim();
    if (!n) return toast("Type a colour name first");
    if (colours.some((c) => c.name.toLowerCase() === n.toLowerCase())) return toast("This colour already exists");
    setColours([...colours, { key: key(), name: n, hex: "#9a9a9a", stock: 0 }]);
    setNewColour("");
  }

  /** Saves photos and colours once the product has an id. Stops at the first error. */
  async function syncExtras(id: number): Promise<string | null> {
    const keepCols = new Set(colours.flatMap((c) => (c.id ? [c.id] : [])));
    for (const c of base?.colours ?? []) {
      if (!keepCols.has(c.id)) {
        const r = await run(`/api/v1/admin/products/${id}/colours/${c.id}`, { method: "DELETE" });
        if (!r.ok) return r.message;
      }
    }
    for (const c of colours) {
      const was = base?.colours.find((x) => x.id === c.id);
      if (!c.id) {
        const r = await run(`/api/v1/admin/products/${id}/colours`, { method: "POST", body: { name: c.name, hex: c.hex, stock: c.stock } });
        if (!r.ok) return r.message;
      } else if (was && (was.name !== c.name || was.stock !== c.stock)) {
        const r = await run(`/api/v1/admin/products/${id}/colours/${c.id}`, { method: "PATCH", body: { name: c.name, stock: c.stock } });
        if (!r.ok) return r.message;
      }
    }

    const keepImgs = new Set(photos.flatMap((p) => (p.id ? [p.id] : [])));
    for (const i of base?.images ?? []) {
      if (!keepImgs.has(i.id)) {
        const r = await run(`/api/v1/admin/products/${id}/images/${i.id}`, { method: "DELETE" });
        if (!r.ok) return r.message;
      }
    }
    const ids = new Map<string, number>();
    for (const p of photos) {
      if (p.id) { ids.set(p.key, p.id); continue; }
      if (!p.file) continue;
      const up = await run<{ path: string; uploadUrl: string; method: string; headers: Record<string, string> }>(`/api/v1/admin/products/${id}/images/upload-url`, { method: "POST", body: { contentType: p.file.type, size: p.file.size } });
      if (!up.ok) return up.message;
      try {
        const put = await fetch(up.data.uploadUrl, { method: up.data.method, headers: up.data.headers, body: p.file });
        if (!put.ok) return "A photo could not be uploaded. Try again.";
      } catch {
        return "No connection while uploading a photo.";
      }
      const saved = await run<{ id: number }>(`/api/v1/admin/products/${id}/images`, { method: "POST", body: { path: up.data.path } });
      if (!saved.ok) return saved.message;
      ids.set(p.key, saved.data.id);
    }
    const order = photos.flatMap((p) => (ids.has(p.key) ? [ids.get(p.key)!] : []));
    if (order.length > 0) {
      const r = await run(`/api/v1/admin/products/${id}/images`, { method: "PATCH", body: { items: order.map((pid, i) => ({ id: pid, sortOrder: i })) } });
      if (!r.ok) return r.message;
    }
    return null;
  }

  async function save() {
    if (busy || lockAll) return;
    if (role === "admin") {
      if (name.trim().length < 2) return toast("Type a product name first");
      if (kind.trim().length < 2) return toast("Type the kind, for example Two-tone, black dial");
      if (priceN !== null && priceN < 1) return toast("The price must be more than zero");
    }
    setBusy(true);
    const seo = { seoTitle: seoTitle.trim() || null, seoDescription: seoDesc.trim() || null };
    const fields = role === "admin"
      ? { name: name.trim(), kind: kind.trim(), gender: genderFor(categories.find((c) => c.id === categoryId)?.name, product?.gender ?? "unisex"), categoryId, description: desc.trim() || null, price: priceN, oldPrice: oldN, costPrice: toInt(costPrice), tag: joinTags(tags), active, ...seo }
      : seo;

    let id = product?.id;
    if (mode === "new") {
      const r = await run<{ id: number }>("/api/v1/admin/products", { method: "POST", body: fields });
      if (!r.ok) { setBusy(false); return toast(r.message); }
      id = r.data.id;
    } else {
      const r = await run(`/api/v1/admin/products/${id}`, { method: "PATCH", body: fields });
      if (!r.ok) { setBusy(false); return toast(r.message); }
    }
    if (role === "admin" && id) {
      const problem = await syncExtras(id);
      if (problem) {
        setBusy(false);
        toast(`Saved, but: ${problem}`);
        if (mode === "new") router.replace(`/admin/products/${id}`);
        else router.refresh();
        return;
      }
    }
    setBusy(false);
    toast(mode === "new" ? "Product added. The website shows it now." : "Product saved. The website shows it now.");
    router.push("/admin/products");
    router.refresh();
  }

  async function remove() {
    if (!product || busy) return;
    setBusy(true);
    const r = await run<{ deleted: boolean; hidden: boolean }>(`/api/v1/admin/products/${product.id}`, { method: "DELETE" });
    setBusy(false);
    if (!r.ok) return toast(r.message);
    toast(r.data.hidden ? "Product hidden from the website" : "Product deleted");
    router.push("/admin/products");
    router.refresh();
  }

  const seg = (on: boolean) => `min-h-10 cursor-pointer whitespace-nowrap rounded-lg px-4 text-[13px] font-medium transition ${on ? "bg-[#0b0b0b] text-white" : "text-[#4a4a4a] hover:bg-[#ececec]"}`;
  const cardTitle = (t: string) => <h2 className={`${headingCls} mb-4 text-2xl`}>{t}</h2>;

  return (
    <>
      <div role="tablist" className="mb-5 inline-flex flex-wrap gap-1 rounded-xl bg-[#ebebeb] p-1">
        {TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={seg(tab === t)} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      {lockMain && <p className="mb-4 text-[13px] text-[#6e6e6e]">{role === "seo" ? "The SEO role can change only the SEO tab." : "You can look at this product but not change it."}</p>}

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-5">
          {tab === "Details" && (
            <>
              <section className={cardCls}>
                {cardTitle("Details")}
                <div className="flex flex-wrap gap-4">
                  <Field label="Name" id="pf-name" required><input id="pf-name" className={inputCls} value={name} disabled={lockMain} placeholder="e.g. Roven Classic" maxLength={80} onChange={(e) => setName(e.target.value)} /></Field>
                  <Field label="Web address (slug)" id="pf-slug"><input id="pf-slug" className={inputCls} readOnly disabled value={product?.slug ?? slugOf(name)} /></Field>
                </div>
                <div className="mt-4 flex flex-wrap gap-4">
                  <Field label="Kind" id="pf-kind" required><input id="pf-kind" className={inputCls} value={kind} disabled={lockMain} placeholder="e.g. Two-tone, black dial" maxLength={80} onChange={(e) => setKind(e.target.value)} /></Field>
                  <Field label="Category" id="pf-cat">
                    <select id="pf-cat" className={inputCls} value={categoryId ?? ""} disabled={lockMain} onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : null)}>
                      <option value="">None</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </Field>
                </div>
                <label className={`${labelCls} mt-4 mb-1.5 block`} htmlFor="pf-desc">Description</label>
                <textarea id="pf-desc" rows={4} className={inputCls} value={desc} disabled={lockMain} placeholder="Short text about the watch" maxLength={2000} onChange={(e) => setDesc(e.target.value)} />
              </section>
              <section className={cardCls}>
                {cardTitle("Price")}
                <div className="flex flex-wrap gap-4">
                  <Field label="Price (Rs)" id="pf-price"><input id="pf-price" inputMode="numeric" className={inputCls} value={price} disabled={lockMain} placeholder="3599" onChange={(e) => setPrice(digits(e.target.value))} /></Field>
                  <Field label="Old price (Rs)" id="pf-old"><input id="pf-old" inputMode="numeric" className={inputCls} value={oldPrice} disabled={lockMain} placeholder="4499" onChange={(e) => setOldPrice(digits(e.target.value))} /></Field>
                  <Field label="Discount (%)" id="pf-off" hint={priceN === null ? "Type the price first." : "Works out the old price for you."}><input id="pf-off" inputMode="numeric" className={inputCls} value={off ? String(off) : ""} disabled={lockMain || priceN === null} placeholder="20" onChange={(e) => setDiscount(e.target.value)} /></Field>
                  {role === "admin" && <Field label="Cost price (Rs)" id="pf-cost"><input id="pf-cost" inputMode="numeric" className={inputCls} value={costPrice} placeholder="0" onChange={(e) => setCostPrice(digits(e.target.value))} /></Field>}
                </div>
                <p className="mt-3 text-xs text-[#6e6e6e]">Leave the price empty for &quot;price on request&quot;. Cost price is hidden from the SEO and developer roles.</p>
              </section>
            </>
          )}

          {tab === "Photos" && (
            <section
              className={`${cardCls} transition ${dropOver ? "!border-[#0b0b0b] !bg-[#f4f4f4]" : ""}`}
              onDragOver={(e) => { if (role === "admin") { e.preventDefault(); if (!dragKey) setDropOver(true); } }}
              onDragLeave={() => setDropOver(false)}
              onDrop={(e) => dropPhoto(e)}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className={`${headingCls} text-2xl`}>Photos</h2>
                <span className="text-[13px] text-[#6e6e6e]">{photos.length} of {MAX_PHOTOS} · drag to change the order, the first is the main one</span>
              </div>
              {photos.length === 0 && <p className="mb-3.5 text-[13px] text-[#6e6e6e]">No photos yet. The logo shows on the website until you add one.</p>}
              <div className="flex flex-wrap gap-4">
                {photos.map((p, i) => (
                  <div key={p.key} draggable={role === "admin"} onDragStart={() => setDragKey(p.key)} onDragEnd={() => setDragKey(null)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.stopPropagation(); dropPhoto(e, p.key); }} className={`w-[150px] flex-none ${role === "admin" ? "cursor-grab active:cursor-grabbing" : ""} ${dragKey === p.key ? "opacity-40" : ""}`}>
                    <div className="relative size-[150px] overflow-hidden rounded-xl bg-[linear-gradient(145deg,#f4f4f4,#cfcfcf)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt="" className="size-full object-cover" />
                      <span className={`absolute top-2 left-2 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.05em] ${i === 0 ? "border-[#0b0b0b] bg-[#0b0b0b] text-white" : "border-[#e4e4e4] bg-[#e4e4e4] text-[#0b0b0b]"}`}>{i === 0 ? "Main" : `Photo ${i + 1}`}</span>
                    </div>
                    {role === "admin" && (
                      <div className="mt-2 flex gap-1.5">
                        <button type="button" className={`${smBtn} flex-1 !px-0`} aria-label="Move left" onClick={() => movePhoto(i, -1)}>←</button>
                        <button type="button" className={`${smBtn} flex-1 !px-0`} aria-label="Move right" onClick={() => movePhoto(i, 1)}>→</button>
                        <button type="button" className={`${smBtn} flex-1 !px-0`} aria-label="Delete photo" onClick={() => setPhotos((cur) => cur.filter((x) => x.key !== p.key))}>×</button>
                      </div>
                    )}
                  </div>
                ))}
                {role === "admin" && photos.length < MAX_PHOTOS && (
                  <>
                    <input ref={fileRef} type="file" accept={TYPES.join(",")} multiple hidden onChange={(e) => addFiles(e.target.files)} />
                    <button type="button" onClick={() => fileRef.current?.click()} className={`${btnCls} h-[150px] w-[150px] flex-none flex-col self-start !rounded-xl !border-dashed`}>
                      <span className="text-[26px] leading-none">+</span>Add photo<span className="text-[11px] font-normal text-[#6e6e6e]">or drop files here</span><span className="text-[11px] font-normal text-[#6e6e6e]">JPG, PNG, WebP · 2 MB</span>
                    </button>
                  </>
                )}
              </div>
              {mode === "new" && photos.length > 0 && <p className="mt-3 text-xs text-[#6e6e6e]">Photos are uploaded when you press Add product.</p>}
            </section>
          )}

          {tab === "Colours" && (
            <section className={`${cardCls} !px-0 !pb-0`}>
              <div className="px-[22px] pb-3.5">
                <h2 className={`${headingCls} text-2xl`}>Colours and stock</h2>
                <div className="text-[13px] text-[#6e6e6e]">Stock is counted for each colour. Total: <b>{totalStock}</b></div>
              </div>
              <table className="w-full border-collapse text-sm">
                <thead><tr>{["Colour", "Stock", ""].map((h) => <th key={h} className="border-b border-[#e6e6e6] bg-[#fafafa] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[.08em] text-[#6e6e6e]">{h}</th>)}</tr></thead>
                <tbody>
                  {colours.length === 0 && <tr><td colSpan={3} className="px-4 py-6 text-center text-[13px] text-[#6e6e6e]">No colours yet. Add one below.</td></tr>}
                  {colours.map((c) => (
                    <tr key={c.key}>
                      <td className="border-b border-[#efefef] px-4 py-3.5"><svg width="20" height="20" className="mr-2.5 inline align-middle" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill={c.hex} stroke="#0b0b0b" strokeOpacity=".3" /></svg>{c.name}</td>
                      <td className="border-b border-[#efefef] px-4 py-3.5">
                        <div className="inline-flex items-center overflow-hidden rounded-[10px] border border-[#d2d2d2]">
                          <button type="button" disabled={role !== "admin"} className={`${smBtn} !min-w-9 !rounded-none !border-0`} aria-label="Less stock" onClick={() => setStock(c.key, -1)}>−</button>
                          <span className="min-w-11 text-center font-semibold">{c.stock}</span>
                          <button type="button" disabled={role !== "admin"} className={`${smBtn} !min-w-9 !rounded-none !border-0`} aria-label="More stock" onClick={() => setStock(c.key, 1)}>+</button>
                        </div>
                      </td>
                      <td className="border-b border-[#efefef] px-4 py-3.5 text-right">{role === "admin" && <button type="button" className={smBtn} onClick={() => setColours((cur) => cur.filter((x) => x.key !== c.key))}>Remove</button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {role === "admin" && (
                <div className="flex flex-wrap gap-2.5 rounded-b-[14px] bg-[#fafafa] px-[22px] py-[18px]">
                  <input className={`${inputCls} flex-[1_1_200px] !bg-white`} placeholder="New colour name" aria-label="New colour name" value={newColour} maxLength={40} onChange={(e) => setNewColour(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addColour(); } }} />
                  <button type="button" className={btnSolidCls} onClick={addColour}>Add colour</button>
                </div>
              )}
            </section>
          )}

          {tab === "SEO" && (
            <section className={cardCls}>
              <h2 className={`${headingCls} mb-1.5 text-2xl`}>Search (SEO)</h2>
              <p className="mb-4 text-[13px] text-[#6e6e6e]">The SEO role can edit only these two fields.</p>
              <label className={`${labelCls} mb-1.5 block`} htmlFor="pf-st">Title</label>
              <input id="pf-st" className={inputCls} placeholder="Shown on Google" value={seoTitle} disabled={lockAll} onChange={(e) => setSeoTitle(e.target.value.slice(0, 60))} />
              <p className="mt-1.5 mb-3.5 text-xs text-[#6e6e6e]">{seoTitle.length} of 60 letters</p>
              <label className={`${labelCls} mb-1.5 block`} htmlFor="pf-sd">Description</label>
              <textarea id="pf-sd" rows={4} className={inputCls} placeholder="Short text under the title" value={seoDesc} disabled={lockAll} onChange={(e) => setSeoDesc(e.target.value.slice(0, 160))} />
              <p className="mt-1.5 mb-[18px] text-xs text-[#6e6e6e]">{seoDesc.length} of 160 letters</p>
              <div className={`${labelCls} mb-1.5`}>Google preview</div>
              <div className="rounded-xl border border-[#e6e6e6] bg-white p-4">
                <div className="text-xs text-[#4a4a4a]">rovencollection.com › products</div>
                <div className="my-1 text-[19px] font-semibold">{seoTitle || `${name.trim() || "Product name"} | Roven Collection`}</div>
                <div className="text-sm leading-normal text-[#4a4a4a]">{seoDesc || "Cash on delivery all across Pakistan. Add a short description to improve how this page looks on Google."}</div>
              </div>
            </section>
          )}
        </div>

        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
          <ProductPreview name={name} description={desc} tags={tags} price={priceN} oldPrice={oldN} images={photos.map((p) => p.url)} />
          <section className={cardCls}>
            {cardTitle("Visibility")}
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">{active ? "Visible on the website" : "Hidden from the website"}</span>
              <button type="button" role="switch" aria-checked={active} aria-label="Show on the website" disabled={lockMain} onClick={() => setActive((a) => !a)} className={`relative h-[26px] w-[46px] flex-none cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${active ? "bg-[#0b0b0b]" : "bg-[#c4c4c4]"}`}>
                <i className={`absolute top-[3px] size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.3)] transition-[left] ${active ? "left-[23px]" : "left-[3px]"}`} />
              </button>
            </div>
            <label className={`${labelCls} mt-4 mb-1.5 block`} htmlFor="pf-tag">Tags</label>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-[#0b0b0b] py-1 pr-1.5 pl-3 text-[11px] font-semibold tracking-[.1em] text-white">
                  {t}
                  {!lockMain && <button type="button" aria-label={`Remove ${t}`} onClick={() => setTags((cur) => cur.filter((x) => x !== t))} className="flex size-4 cursor-pointer items-center justify-center rounded-full bg-white/20 transition hover:bg-white/40"><LuX size={11} aria-hidden="true" /></button>}
                </span>
              ))}
            </div>
            <input id="pf-tag" className={`${inputCls} ${tags.length ? "mt-2" : ""}`} value={tagText} disabled={lockMain || tags.length >= MAX_TAGS} placeholder={tags.length >= MAX_TAGS ? `Up to ${MAX_TAGS} tags` : "Type a tag, then a comma"} maxLength={40}
              onChange={(e) => { const v = e.target.value; if (v.includes(",")) addTag(v); else setTagText(v); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(tagText); } else if (e.key === "Backspace" && !tagText && tags.length) setTags((cur) => cur.slice(0, -1)); }}
              onBlur={() => addTag(tagText)} />
            <p className="mt-1.5 text-xs text-[#6e6e6e]">Press comma or Enter to make a tag. Up to {MAX_TAGS}.</p>
          </section>
          {!lockAll && (
            <div className="flex flex-col gap-2.5">
              <button type="button" disabled={busy} className={`${btnSolidCls} !min-h-12 w-full disabled:opacity-60`} onClick={save}>{busy ? "Saving…" : mode === "new" ? "Add product" : "Save product"}</button>
              <Link href="/admin/products" className={`${btnCls} w-full`}>Cancel</Link>
              {mode === "edit" && role === "admin" && <button type="button" className={`${btnCls} w-full !border-dashed`} onClick={() => setDelOpen(true)}>Delete or hide product</button>}
            </div>
          )}
        </div>
      </div>

      {delOpen && (
        <>
          <button type="button" aria-label="Close" className="fixed inset-0 z-40 cursor-default bg-black/45" onClick={() => setDelOpen(false)} />
          <div role="dialog" aria-label="Delete this product?" className="fixed top-[140px] left-1/2 z-50 w-[min(440px,92vw)] -translate-x-1/2 rounded-2xl bg-white p-[26px] shadow-[0_30px_80px_rgba(0,0,0,.35)]">
            <h2 className={`${headingCls} mb-2.5 text-[26px]`}>Delete this product?</h2>
            <p className="mb-[22px] text-sm leading-[1.55] text-[#4a4a4a]">If it has orders, it cannot be deleted. It is hidden from the website instead and stays in your order history. If it never had orders, it is removed for good.</p>
            <div className="flex flex-wrap justify-end gap-2.5">
              <button type="button" className={btnCls} onClick={() => setDelOpen(false)}>Keep it</button>
              <button type="button" disabled={busy} className={btnSolidCls} onClick={remove}>Delete or hide</button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
