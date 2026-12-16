"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export type Note = { title: string; text: string; href: string };

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
const menuCls = "absolute top-[52px] z-30 rounded-[14px] border border-[#e0e0e0] bg-white p-2 shadow-[0_20px_60px_rgba(0,0,0,.2)]";
const itemCls = "block w-full rounded-lg px-3.5 py-3 text-left text-sm font-medium text-[#0b0b0b] hover:bg-[#f2f2f2]";

/** Search, notifications and account menu. Same on every admin page. */
export function Topbar({ userName, notes }: { userName: string; notes: Note[] }) {
  const router = useRouter();
  const [menu, setMenu] = useState<"bell" | "user" | null>(null);
  const [read, setRead] = useState(false);
  const [q, setQ] = useState("");
  const unread = !read && notes.length > 0;

  function search(e: FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/admin/orders?q=${encodeURIComponent(q.trim())}`);
  }
  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="relative mb-[26px] flex flex-wrap items-center justify-between gap-3.5 pl-14 lg:pl-0">
      <form onSubmit={search} role="search" className="relative block max-w-[420px] flex-[1_1_240px]">
        <label className="sr-only" htmlFor="admin-search">Search</label>
        <svg className="absolute left-3.5 top-[13px]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6e6e6e" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        <input
          id="admin-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search orders, customers, products"
          className="min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-white py-2.5 pl-10 pr-3.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b]"
        />
      </form>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Notifications"
          aria-expanded={menu === "bell"}
          onClick={() => setMenu(menu === "bell" ? null : "bell")}
          className="relative flex size-11 items-center justify-center rounded-[10px] border border-[#d2d2d2] bg-white transition hover:border-[#0b0b0b] hover:bg-[#f0f0f0]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M6 9a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 004 0" /></svg>
          {unread && <span className="absolute right-[11px] top-[9px] size-[9px] rounded-full border-2 border-white bg-[#0b0b0b]" />}
        </button>
        <button
          type="button"
          aria-label="Account menu"
          aria-expanded={menu === "user"}
          onClick={() => setMenu(menu === "user" ? null : "user")}
          className="flex min-h-[42px] items-center gap-2.5 rounded-[10px] border border-[#d2d2d2] bg-white px-1.5 transition hover:border-[#0b0b0b] hover:bg-[#f0f0f0]"
        >
          <span className="inline-flex size-[30px] items-center justify-center rounded-full bg-[#0b0b0b] text-xs font-bold text-white">{initials(userName)}</span>
          <span className="hidden pr-2 text-[13px] font-medium sm:inline">{userName}</span>
        </button>
      </div>

      {menu && <button type="button" aria-label="Close menu" onClick={() => setMenu(null)} className="fixed inset-0 z-20 cursor-default bg-transparent" />}
      {menu === "bell" && (
        <div role="menu" className={`${menuCls} right-0 w-[min(300px,92vw)] sm:right-[150px]`}>
          <div className="flex items-center justify-between px-3.5 pb-1.5 pt-2.5">
            <b className="text-[13px] font-semibold">Notifications</b>
            <button type="button" className="text-xs font-semibold underline" onClick={() => { setRead(true); setMenu(null); }}>Mark all read</button>
          </div>
          {notes.length === 0 && <p className="px-3.5 py-3 text-sm text-[#6e6e6e]">Nothing new.</p>}
          {notes.map((n) => (
            <Link key={n.title} href={n.href} onClick={() => setMenu(null)} className={itemCls}>
              <b>{n.title}</b>
              <br />
              <span className="text-xs text-[#6e6e6e]">{n.text}</span>
            </Link>
          ))}
        </div>
      )}
      {menu === "user" && (
        <div role="menu" className={`${menuCls} right-0 w-[220px]`}>
          <Link href="/admin/settings" onClick={() => setMenu(null)} className={itemCls}>Account settings</Link>
          <Link href="/admin/team" onClick={() => setMenu(null)} className={itemCls}>Team</Link>
          <button type="button" onClick={logout} className={itemCls}>Log out</button>
        </div>
      )}
    </div>
  );
}
