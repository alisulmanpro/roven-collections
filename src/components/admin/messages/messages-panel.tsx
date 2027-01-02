"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { topicLabel } from "@/lib/contact";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { btnCls, cardCls } from "../ui";

type Row = { id: number; name: string; phone: string | null; email: string | null; topic: string; message: string; handled: boolean; createdAt: string };

const smBtn = `${btnCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`;
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

/** Contact page messages: newest first, answer by WhatsApp or email, then mark as answered. */
export function MessagesPanel({ rows: first, filter }: { rows: Row[]; filter: "new" | "all" }) {
  const router = useRouter();
  const toast = useToast();
  const { run } = useAdminRequest();
  const [rows, setRows] = useState(first);

  async function toggle(r: Row) {
    const res = await run(`/api/v1/admin/messages/${r.id}`, { method: "PATCH", body: { handled: !r.handled } });
    if (!res.ok) return toast(res.message);
    setRows((cur) => (filter === "new" && !r.handled ? cur.filter((x) => x.id !== r.id) : cur.map((x) => (x.id === r.id ? { ...x, handled: !r.handled } : x))));
    toast(r.handled ? "Moved back to new" : "Marked as answered");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Link href="/admin/messages" className={`${smBtn} ${filter === "new" ? "!border-[#0b0b0b] !bg-[#0b0b0b] !text-white" : ""}`}>New</Link>
        <Link href="/admin/messages?show=all" className={`${smBtn} ${filter === "all" ? "!border-[#0b0b0b] !bg-[#0b0b0b] !text-white" : ""}`}>All</Link>
      </div>
      {rows.length === 0 && <div className={`${cardCls} py-12 text-center text-sm text-[#6e6e6e]`}>{filter === "new" ? "No new messages." : "No messages yet."}</div>}
      {rows.map((r) => (
        <article key={r.id} className={`${cardCls} ${r.handled ? "opacity-70" : ""}`}>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="font-semibold">{r.name}</span>
            <span className="rounded-full border border-[#0b0b0b] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[.05em]">{topicLabel(r.topic)}</span>
            {r.handled && <span className="rounded-full bg-[#e4e4e4] px-2.5 py-0.5 text-[11px] font-semibold uppercase">Answered</span>}
            <span className="ml-auto text-xs text-[#6e6e6e]">{when(r.createdAt)}</span>
          </div>
          <p className="text-sm leading-6 whitespace-pre-line text-[#262626]">{r.message}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            {r.phone && <a className={smBtn} href={`https://wa.me/${r.phone}`} target="_blank" rel="noopener noreferrer">WhatsApp {r.phone}</a>}
            {r.phone && <a className={smBtn} href={`tel:+${r.phone}`}>Call</a>}
            {r.email && <a className={smBtn} href={`mailto:${r.email}`}>Email {r.email}</a>}
            <button type="button" className={`${smBtn} ml-auto`} onClick={() => toggle(r)}>{r.handled ? "Move back to new" : "Mark as answered"}</button>
          </div>
        </article>
      ))}
    </div>
  );
}
