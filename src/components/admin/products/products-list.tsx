"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ProductListRow } from "@/server/admin-products-view";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { btnCls, btnSolidCls, cardCls, headingCls, labelCls, rs } from "../ui";

const th = "whitespace-nowrap border-b border-[#e6e6e6] bg-[#fafafa] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[.08em] text-[#6e6e6e]";
const td = "border-b border-[#efefef] px-4 py-3.5 align-middle";
const smBtn = `${btnCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`;
const inputCls = "min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-white px-3.5 py-2.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b]";
const seg = (on: boolean) => `min-h-10 cursor-pointer whitespace-nowrap rounded-lg px-4 text-[13px] font-medium transition ${on ? "bg-[#0b0b0b] text-white" : "text-[#4a4a4a] hover:bg-[#ececec]"}`;
const delCls = `${smBtn} !border-[#d00000] !bg-[#d00000] !text-white hover:!bg-[#a80000]`;
const tabs = "inline-flex gap-1 rounded-xl bg-[#ebebeb] p-1";

type Sort = "name" | "price" | "stock";
type Filter = "all" | "active" | "hidden";

function stockBadge(stock: number) {
  const cls = stock === 0 ? "border-[#0b0b0b] bg-[#0b0b0b] text-white" : stock < 10 ? "border-[#5c5c5c] bg-[#5c5c5c] text-white" : "border-[#e4e4e4] bg-[#e4e4e4] text-[#0b0b0b]";
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[.05em] ${cls}`}>{stock === 0 ? "Out" : `${stock} in stock`}</span>;
}

function Switch({ on, disabled, label, onClick }: { on: boolean; disabled?: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={onClick} className={`relative h-[26px] w-[46px] flex-none rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${on ? "bg-[#0b0b0b]" : "bg-[#c4c4c4]"} cursor-pointer`}>
      <i className={`absolute top-[3px] size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.3)] transition-[left] ${on ? "left-[23px]" : "left-[3px]"}`} />
    </button>
  );
}

function Thumb({ src, size, logo }: { src: string | null; size: number; logo: number }) {
  return (
    <div className={`flex items-center justify-center overflow-hidden rounded-[10px] bg-[linear-gradient(145deg,#f2f2f2,#d6d6d6)] ${size ? "" : "size-full"}`} style={size ? { width: size, height: size } : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="" className="size-full object-cover" /> : <img src="/brand/roven-mark.png" alt="" width={logo} className="opacity-35" />}
    </div>
  );
}

export function ProductsList({ rows, canEdit }: { rows: ProductListRow[]; canEdit: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const { run } = useAdminRequest();
  const [items, setItems] = useState(rows);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("name");
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<"list" | "grid">("list");
  const [busy, setBusy] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<ProductListRow | null>(null);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = items.filter((p) => (filter === "all" || (filter === "active" ? p.active : !p.active)) && (!term || p.name.toLowerCase().includes(term)));
    const num = (p: ProductListRow) => p.price ?? 1e9;
    return [...list].sort((a, b) => (sort === "price" ? num(a) - num(b) : sort === "stock" ? a.stock - b.stock : a.name.localeCompare(b.name)));
  }, [items, q, sort, filter]);

  async function flip(p: ProductListRow) {
    if (busy) return;
    setBusy(p.id);
    const res = await run(`/api/v1/admin/products/${p.id}`, { method: "PATCH", body: { active: !p.active } });
    setBusy(null);
    if (!res.ok) return toast(res.message);
    setItems((cur) => cur.map((x) => (x.id === p.id ? { ...x, active: !p.active } : x)));
    toast(`${p.name} ${p.active ? "is now hidden" : "is now on the website"}`);
    router.refresh();
  }

  async function remove(p: ProductListRow) {
    if (busy) return;
    setBusy(p.id);
    const res = await run<{ deleted: boolean; hidden: boolean }>(`/api/v1/admin/products/${p.id}`, { method: "DELETE" });
    setBusy(null);
    setToDelete(null);
    if (!res.ok) return toast(res.message);
    if (res.data.hidden) setItems((cur) => cur.map((x) => (x.id === p.id ? { ...x, active: false } : x)));
    else setItems((cur) => cur.filter((x) => x.id !== p.id));
    toast(res.data.hidden ? `${p.name} has orders, so it is hidden instead` : `${p.name} deleted`);
    router.refresh();
  }

  const price = (p: ProductListRow) => (p.price === null ? "On request" : rs(p.price));

  return (
    <>
      <div className="mb-[18px] flex flex-wrap items-end gap-3.5">
        <div className="flex-[1_1_240px]">
          <label className={`${labelCls} mb-1.5 block`} htmlFor="p-q">Search</label>
          <input id="p-q" className={inputCls} placeholder="Product name" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex-[0_0_190px]">
          <label className={`${labelCls} mb-1.5 block`} htmlFor="p-sort">Sort by</label>
          <select id="p-sort" className={inputCls} value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="name">Name</option>
            <option value="price">Price, low to high</option>
            <option value="stock">Stock, low to high</option>
          </select>
        </div>
        <div className={tabs} role="group" aria-label="Status">
          {(["all", "active", "hidden"] as const).map((f) => (
            <button key={f} type="button" className={seg(filter === f)} onClick={() => setFilter(f)}>{f === "all" ? "All" : f === "active" ? "Active" : "Hidden"}</button>
          ))}
        </div>
        <div className={tabs} role="group" aria-label="View">
          <button type="button" className={seg(view === "list")} onClick={() => setView("list")}>List</button>
          <button type="button" className={seg(view === "grid")} onClick={() => setView("grid")}>Grid</button>
        </div>
        {canEdit && <Link href="/admin/products/new" className={`${btnSolidCls} ml-auto`}>Add product</Link>}
      </div>

      {shown.length === 0 ? (
        <div className={`${cardCls} p-12 text-center`}>
          <h2 className={`${headingCls} text-2xl`}>No products found</h2>
          <p className="mt-1.5 text-sm text-[#6e6e6e]">{items.length === 0 ? "Add your first product." : "Try a different search."}</p>
        </div>
      ) : view === "list" ? (
        <section className={`${cardCls} overflow-hidden !p-0`}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead><tr><th className={th} /><th className={th}>Product</th><th className={th}>Category</th><th className={th}>Price</th><th className={th}>Stock</th><th className={th}>On website</th><th className={th} /></tr></thead>
              <tbody>
                {shown.map((p) => (
                  <tr key={p.id} className="transition-colors hover:[&>td]:bg-[#f7f7f7]">
                    <td className={`${td} w-[72px]`}><Thumb src={p.image} size={52} logo={30} /></td>
                    <td className={td}><span className="font-semibold">{p.name}</span></td>
                    <td className={td}>{p.category ?? "None"}</td>
                    <td className={`${td} whitespace-nowrap`}>{price(p)}{p.oldPrice ? <s className="ml-2 text-xs text-[#6e6e6e]">{rs(p.oldPrice)}</s> : null}</td>
                    <td className={td}>{stockBadge(p.stock)}</td>
                    <td className={td}><Switch on={p.active} disabled={!canEdit || busy === p.id} label={`Show ${p.name} on the website`} onClick={() => flip(p)} /></td>
                    <td className={`${td} whitespace-nowrap text-right`}>
                      <Link href={`/admin/products/${p.id}`} className={smBtn}>Edit</Link>
                      {canEdit && <button type="button" disabled={busy === p.id} onClick={() => setToDelete(p)} className={`${delCls} ml-2 disabled:opacity-60`}>Delete</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="flex flex-wrap gap-5">
          {shown.map((p) => (
            <div key={p.id} className={`${cardCls} max-w-[300px] flex-[1_1_230px] !p-3.5`}>
              <div className="mb-3 aspect-square"><Thumb src={p.image} size={0} logo={70} /></div>
              <div className="flex items-center justify-between gap-2">
                <b className="text-[15px] font-semibold">{p.name}</b>
                <Switch on={p.active} disabled={!canEdit || busy === p.id} label={`Show ${p.name} on the website`} onClick={() => flip(p)} />
              </div>
              <div className="mt-1 mb-3 text-[13px] text-[#6e6e6e]">{price(p)} · {p.stock === 0 ? "Out of stock" : `${p.stock} in stock`}</div>
              <div className="flex gap-2">
                <Link href={`/admin/products/${p.id}`} className={`${smBtn} flex-1`}>Edit</Link>
                {canEdit && <button type="button" disabled={busy === p.id} onClick={() => setToDelete(p)} className={`${delCls} flex-1 disabled:opacity-60`}>Delete</button>}
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="mt-[18px] text-[13px] text-[#6e6e6e]">A product that already has orders cannot be deleted. It is hidden instead.</p>

      {toDelete && (
        <>
          <button type="button" aria-label="Close" className="fixed inset-0 z-40 cursor-default bg-black/45" onClick={() => setToDelete(null)} />
          <div role="dialog" aria-label={`Delete ${toDelete.name}?`} className="fixed top-[140px] left-1/2 z-50 w-[min(440px,92vw)] -translate-x-1/2 rounded-2xl bg-white p-[26px] shadow-[0_30px_80px_rgba(0,0,0,.35)]">
            <h2 className={`${headingCls} mb-2.5 text-[26px]`}>Delete {toDelete.name}?</h2>
            <p className="mb-[22px] text-sm leading-[1.55] text-[#4a4a4a]">If it has orders, it cannot be deleted. It is hidden from the website instead and stays in your order history. If it never had orders, it is removed for good.</p>
            <div className="flex flex-wrap justify-end gap-2.5">
              <button type="button" className={btnCls} onClick={() => setToDelete(null)}>Keep it</button>
              <button type="button" disabled={busy !== null} className={`${btnCls} !border-[#d00000] !bg-[#d00000] !text-white hover:!bg-[#a80000]`} onClick={() => remove(toDelete)}>Delete</button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
