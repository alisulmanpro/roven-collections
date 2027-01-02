"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { btnCls, btnSolidCls, cardCls, headingCls, labelCls } from "../ui";

type Item = { id: number; text: string; link: string | null; live: boolean; endsAt: string | null };
type Patch = { text?: string; live?: boolean; endsAt?: string | null };

// End times are typed and shown in Pakistan time (UTC+5, no daylight saving), the same on the
// server and in the browser, so the page renders the same text in both places.
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
/** "2027-01-10T23:59" from the date box (Pakistan time) → ISO time for the API. */
const toIso = (local: string) => (local ? new Date(`${local}:00+05:00`).toISOString() : null);
/** ISO time → value for the date box, in Pakistan time. */
const toLocal = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + PKT_OFFSET_MS).toISOString().slice(0, 16) : "");
const isPast = (local: string) => !!local && new Date(`${local}:00+05:00`).getTime() <= Date.now();
const ended = (i: Item) => !!i.endsAt && new Date(i.endsAt).getTime() <= Date.now();
const endLabel = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
type Speed = "slow" | "normal" | "fast";
type LinkOpt = { value: string; label: string };
const SPEEDS: { id: Speed; label: string; seconds: number }[] = [
  { id: "slow", label: "Slow", seconds: 55 },
  { id: "normal", label: "Normal", seconds: 30 },
  { id: "fast", label: "Fast", seconds: 14 },
];
const inputCls = "min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-[#fafafa] px-3.5 py-2.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b] focus:bg-white";
const smBtn = `${btnCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`;

export function NewsPanel({ items: first, speed: firstSpeed, links, max, maxLetters }: { items: Item[]; speed: string; links: LinkOpt[]; max: number; maxLetters: number }) {
  const router = useRouter();
  const toast = useToast();
  const { run } = useAdminRequest();
  const [items, setItems] = useState(first);
  const [speed, setSpeed] = useState<Speed>(SPEEDS.some((s) => s.id === firstSpeed) ? (firstSpeed as Speed) : "normal");
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const live = items.filter((i) => i.live && !ended(i));
  const seconds = SPEEDS.find((s) => s.id === speed)!.seconds;
  const patchLocal = (id: number, p: Partial<Item>) => setItems((cur) => cur.map((i) => (i.id === id ? { ...i, ...p } : i)));
  const linkLabel = (v: string) => links.find((l) => l.value === v)?.label ?? v;

  async function add(liveNow: boolean) {
    const t = text.trim();
    if (t.length < 3) return setErr("Please type the news text.");
    if (items.length >= max) return setErr(`You can keep up to ${max} items. Delete an old one first.`);
    if (isPast(endsAt)) return setErr("The end time must be in the future.");
    if (busy) return;
    setBusy(true);
    const r = await run<Item>("/api/v1/admin/news", { method: "POST", body: { text: t, link: link || null, live: liveNow, endsAt: toIso(endsAt) } });
    setBusy(false);
    if (!r.ok) return setErr(r.message);
    setItems((cur) => [r.data, ...cur]);
    setText(""); setLink(""); setEndsAt(""); setErr("");
    toast(liveNow ? "News is live on the website" : "Saved as a draft");
    router.refresh();
  }

  async function save(i: Item, p: Patch, done?: string) {
    if (busy) return;
    setBusy(true);
    const r = await run<Item>(`/api/v1/admin/news/${i.id}`, { method: "PATCH", body: p });
    setBusy(false);
    if (!r.ok) return toast(r.message);
    patchLocal(i.id, r.data);
    if (done) toast(done);
    router.refresh();
  }

  async function remove(i: Item) {
    if (busy) return;
    setBusy(true);
    const r = await run(`/api/v1/admin/news/${i.id}`, { method: "DELETE" });
    setBusy(false);
    if (!r.ok) return toast(r.message);
    setItems((cur) => cur.filter((x) => x.id !== i.id));
    toast("News deleted");
    router.refresh();
  }

  async function move(index: number, by: -1 | 1) {
    const to = index + by;
    if (to < 0 || to >= items.length || busy) return;
    const next = [...items];
    [next[index], next[to]] = [next[to]!, next[index]!];
    setItems(next);
    setBusy(true);
    const r = await run("/api/v1/admin/news/order", { method: "PUT", body: { ids: next.map((n) => n.id) } });
    setBusy(false);
    if (!r.ok) { setItems(items); return toast(r.message); }
    router.refresh();
  }

  async function chooseSpeed(s: Speed) {
    if (s === speed || busy) return;
    const before = speed;
    setSpeed(s);
    setBusy(true);
    const r = await run("/api/v1/admin/settings/news_speed", { method: "PUT", body: { value: s } });
    setBusy(false);
    if (!r.ok) { setSpeed(before); return toast(r.message); }
    toast("Speed saved");
  }

  const row = (hidden: boolean) =>
    live.map((n) => (
      <span key={`${hidden ? "b" : "a"}${n.id}`} aria-hidden={hidden || undefined} className="inline-flex items-center gap-8 pr-8">
        <span aria-hidden="true" className="text-[8px] text-[#8a8a8a]">◆</span>
        <span className={n.link ? "underline underline-offset-4" : ""}>{n.text}</span>
      </span>
    ));

  return (
    <div className="flex flex-col gap-5">
      <section className={`${cardCls} overflow-hidden !p-0`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e6e6] px-[22px] py-4">
          <div>
            <h2 className={`${headingCls} text-2xl`}>Live preview</h2>
            <p className="text-[13px] text-[#6e6e6e]">This is how the bar looks on the website. Hover to pause.</p>
          </div>
          <div role="group" aria-label="Speed" className="inline-flex rounded-[10px] border border-[#d2d2d2] bg-[#fafafa] p-0.5">
            {SPEEDS.map((s) => (
              <button key={s.id} type="button" onClick={() => chooseSpeed(s.id)} aria-pressed={speed === s.id} className={`rounded-[8px] px-3.5 py-1.5 text-xs font-medium transition ${speed === s.id ? "bg-[#0b0b0b] text-white" : "text-[#3a3a3a] hover:bg-[#ececec]"}`}>{s.label}</button>
            ))}
          </div>
        </div>
        <div className="bg-[#f0f0f0] p-5">
          <div className="overflow-hidden rounded-[10px] border border-[#d2d2d2] bg-white shadow-[0_8px_24px_rgba(0,0,0,.08)]">
            <div className="flex items-center gap-1.5 border-b border-[#e6e6e6] bg-[#fafafa] px-3 py-2" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-[#d2d2d2]" /><span className="size-2.5 rounded-full bg-[#d2d2d2]" /><span className="size-2.5 rounded-full bg-[#d2d2d2]" />
              <span className="ml-3 rounded-md bg-white px-3 py-0.5 text-[11px] text-[#8a8a8a]">rovencollection.com</span>
            </div>
            <div className="group overflow-hidden border-b border-[#e6e6e6] bg-white py-2 text-xs font-medium tracking-[.06em]">
              {live.length === 0 ? (
                <p className="px-4 text-center text-[#8a8a8a]">No news is live. Visitors see no bar.</p>
              ) : (
                <div key={speed} className="mq whitespace-nowrap group-hover:[animation-play-state:paused]" style={{ animationDuration: `${seconds}s` }}>{row(false)}{row(true)}</div>
              )}
            </div>
            <div className="h-16 bg-[#fafafa]" aria-hidden="true" />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-start gap-5">
        <section className={`${cardCls} flex-[2_1_480px]`}>
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h2 className={`${headingCls} text-2xl`}>News items</h2>
            <span className="text-[13px] text-[#6e6e6e]">{live.length} live · {items.length} in total</span>
          </div>
          {items.length === 0 ? (
            <div className="rounded-[10px] border border-dashed border-[#d2d2d2] py-10 text-center text-sm text-[#6e6e6e]">
              <p className="font-medium text-[#0b0b0b]">No news yet</p>
              <p>Add the first item on the right.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((n, idx) => (
                <NewsRow key={n.id} item={n} index={idx} last={items.length - 1} maxLetters={maxLetters} linkLabel={linkLabel} onMove={move} onSave={save} onDelete={remove} />
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-[1_1_320px] flex-col gap-5">
          <section className={cardCls}>
            <h2 className={`${headingCls} mb-4 text-2xl`}>Add news</h2>
            <label className="mb-3 block">
              <span className={`${labelCls} mb-1.5 flex justify-between`}><span>News text</span><span>{text.length}/{maxLetters}</span></span>
              <textarea value={text} maxLength={maxLetters} rows={3} onChange={(e) => { setText(e.target.value); setErr(""); }} placeholder="Example: Free delivery on orders above Rs 5,000" className={`${inputCls} resize-none`} />
            </label>
            <label className="mb-3 block">
              <span className={`${labelCls} mb-1.5 block`}>Link (optional)</span>
              <select value={link} onChange={(e) => setLink(e.target.value)} className={inputCls}>
                <option value="">No link</option>
                {links.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </label>
            <label className="mb-3 block">
              <span className={`${labelCls} mb-1.5 block`}>Stop showing on (optional, Pakistan time)</span>
              <input type="datetime-local" value={endsAt} onChange={(e) => { setEndsAt(e.target.value); setErr(""); }} className={inputCls} />
              <span className="mt-1 block text-xs text-[#8a8a8a]">For a sale: the item hides itself at this time. Leave empty to show it until you switch it off.</span>
            </label>
            {err && <p role="alert" className="mb-3 text-[13px] font-medium text-[#0b0b0b]">{err}</p>}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => add(true)} disabled={busy} className={`${btnSolidCls} flex-1`}>Publish now</button>
              <button type="button" onClick={() => add(false)} disabled={busy} className={`${btnCls} flex-1`}>Save as draft</button>
            </div>
          </section>
          <section className={cardCls}>
            <h2 className={`${headingCls} mb-2 text-2xl`}>How it works</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-[13px] text-[#4a4a4a]">
              <li>Live items scroll in a loop at the top of every page.</li>
              <li>Drafts, switched-off items and items past their end time are never shown.</li>
              <li>The first item is shown first. Use the arrows to change the order.</li>
              <li>Changes appear on the website within a minute.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function NewsRow({ item, index, last, maxLetters, linkLabel, onMove, onSave, onDelete }: {
  item: Item; index: number; last: number; maxLetters: number; linkLabel: (v: string) => string;
  onMove: (i: number, by: -1 | 1) => void; onSave: (i: Item, p: Patch, done?: string) => void; onDelete: (i: Item) => void;
}) {
  const [text, setText] = useState(item.text);
  const [end, setEnd] = useState(toLocal(item.endsAt));
  const endDirty = end !== toLocal(item.endsAt);
  const isEnded = ended(item);
  const dirty = text.trim() !== item.text && text.trim().length >= 3;
  return (
    <li className="flex gap-3 rounded-[12px] border border-[#e6e6e6] bg-[#fafafa] p-3">
      <div className="flex flex-col gap-1">
        <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => onMove(index, -1)} className={`${smBtn} !px-2 disabled:opacity-40`}>↑</button>
        <button type="button" aria-label="Move down" disabled={index === last} onClick={() => onMove(index, 1)} className={`${smBtn} !px-2 disabled:opacity-40`}>↓</button>
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[.06em] ${item.live ? "border-[#0b0b0b] bg-[#0b0b0b] text-white" : "border-[#d2d2d2] bg-white text-[#6e6e6e]"}`}>{isEnded ? "Ended" : item.live ? "Live" : "Draft"}</span>
          {item.endsAt && <span className="text-xs text-[#6e6e6e]">{isEnded ? "Ended" : "Ends"} {endLabel(item.endsAt)}</span>}
          {item.link && <span className="truncate text-xs text-[#6e6e6e]">Links to {linkLabel(item.link)}</span>}
          <span className="ml-auto text-xs text-[#8a8a8a]">{text.length}/{maxLetters}</span>
        </div>
        <input value={text} maxLength={maxLetters} onChange={(e) => setText(e.target.value)} aria-label="News text" className={inputCls} />
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
            <input type="checkbox" role="switch" checked={item.live} onChange={(e) => onSave(item, { live: e.target.checked }, e.target.checked ? "News is live on the website" : "News switched off")} className="size-4 accent-[#0b0b0b]" />
            Show on website
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-medium">
            Ends
            <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} aria-label="Stop showing on" className="min-h-[34px] rounded-[8px] border border-[#d2d2d2] bg-white px-2 text-xs" />
          </label>
          {endDirty && (
            <button type="button" disabled={isPast(end)} title={isPast(end) ? "Pick a time in the future" : undefined} onClick={() => onSave(item, { endsAt: toIso(end) }, end ? "End time saved" : "End time removed")} className={`${btnSolidCls} !min-h-[34px] !px-3 !py-1.5 !text-xs disabled:opacity-40`}>{end ? "Save end time" : "Remove end time"}</button>
          )}
          <span className="ml-auto flex gap-2">
            {dirty && <button type="button" onClick={() => onSave(item, { text: text.trim() }, "News saved")} className={`${btnSolidCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`}>Save</button>}
            <button type="button" onClick={() => onDelete(item)} className={smBtn}>Delete</button>
          </span>
        </div>
      </div>
    </li>
  );
}
