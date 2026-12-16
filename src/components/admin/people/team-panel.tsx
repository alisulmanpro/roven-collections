"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdminRequest } from "../use-admin-request";
import { useToast } from "../toast";
import { btnCls, btnSolidCls, cardCls, headingCls, labelCls } from "../ui";

type Role = "admin" | "seo" | "developer";
type Member = { id: string; name: string; email: string; role: Role; active: boolean };
const ROLE_LABEL: Record<Role, string> = { admin: "Admin", seo: "SEO", developer: "Developer" };
const th = "whitespace-nowrap border-b border-[#e6e6e6] bg-[#fafafa] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[.08em] text-[#6e6e6e]";
const td = "border-b border-[#efefef] px-4 py-3.5 align-middle";
const smBtn = `${btnCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`;
const inputCls = "min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-[#fafafa] px-3.5 py-2.5 text-sm outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b] focus:bg-white";
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
const avatar: Record<Role, string> = { admin: "bg-[#0b0b0b] text-white", seo: "bg-[#5c5c5c] text-white", developer: "bg-[#d2d2d2] text-[#0b0b0b]" };
const badge: Record<Role, string> = { admin: "border-[#0b0b0b] bg-[#0b0b0b] text-white", seo: "border-[#5c5c5c] bg-[#5c5c5c] text-white", developer: "border-[#e4e4e4] bg-[#e4e4e4] text-[#0b0b0b]" };

export function TeamPanel({ members, meId }: { members: Member[]; meId: string }) {
  const router = useRouter();
  const toast = useToast();
  const { run } = useAdminRequest();
  const [team, setTeam] = useState(members);
  const [nName, setNName] = useState("");
  const [nEmail, setNEmail] = useState("");
  const [nRole, setNRole] = useState<Role>("seo");
  const [err, setErr] = useState("");
  const [created, setCreated] = useState<{ name: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [del, setDel] = useState<Member | null>(null);
  const [busy, setBusy] = useState(false);

  const patch = (id: string, p: Partial<Member>) => setTeam((cur) => cur.map((m) => (m.id === id ? { ...m, ...p } : m)));

  async function change(m: Member, body: { role?: Role; active?: boolean }, done: string) {
    if (busy) return;
    setBusy(true);
    const r = await run(`/api/v1/admin/users/${m.id}`, { method: "PATCH", body });
    setBusy(false);
    if (!r.ok) return toast(r.message);
    patch(m.id, body);
    toast(done);
    router.refresh();
  }

  async function create() {
    const name = nName.trim();
    const email = nEmail.trim().toLowerCase();
    if (!name) return setErr("Please type a name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setErr("Please type a valid email.");
    if (team.some((m) => m.email === email)) return setErr("This email is already on the team.");
    if (busy) return;
    setBusy(true);
    const r = await run<{ user: Member; temporaryPassword: string }>("/api/v1/admin/users", { method: "POST", body: { name, email, role: nRole } });
    setBusy(false);
    if (!r.ok) return setErr(r.message);
    setTeam((cur) => [...cur, { id: r.data.user.id, name: r.data.user.name, email: r.data.user.email, role: r.data.user.role, active: r.data.user.active }]);
    setNName(""); setNEmail(""); setErr(""); setCopied(false);
    setCreated({ name, password: r.data.temporaryPassword });
    toast(`${name} added to the team`);
    router.refresh();
  }

  async function remove() {
    if (!del || busy) return;
    setBusy(true);
    const r = await run(`/api/v1/admin/users/${del.id}`, { method: "DELETE" });
    setBusy(false);
    if (!r.ok) { setDel(null); return toast(r.message); }
    setTeam((cur) => cur.filter((m) => m.id !== del.id));
    toast(`${del.name} removed`);
    setDel(null);
    router.refresh();
  }

  return (
    <>
      <div className="flex flex-wrap items-start gap-5">
        <section className={`${cardCls} flex-[2_1_540px] !px-0 !pt-[22px] !pb-1.5`}>
          <h2 className={`${headingCls} px-[22px] pb-3.5 text-2xl`}>Team members</h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead><tr><th className={th}>Member</th><th className={th}>Role</th><th className={th}>Active</th><th className={th} /></tr></thead>
              <tbody>
                {team.map((m) => {
                  const me = m.id === meId;
                  return (
                    <tr key={m.id} className="transition-colors hover:[&>td]:bg-[#f7f7f7]">
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          <span className={`flex size-[38px] flex-none items-center justify-center rounded-full text-[13px] font-bold ${avatar[m.role]}`}>{initials(m.name)}</span>
                          <div><b>{m.name}{me ? " (you)" : ""}</b><div className="text-xs text-[#6e6e6e]">{m.email}</div></div>
                        </div>
                      </td>
                      <td className={td}>
                        <select aria-label={`Role of ${m.name}`} disabled={me || busy} value={m.role} onChange={(e) => change(m, { role: e.target.value as Role }, `${m.name} is now ${ROLE_LABEL[e.target.value as Role]}`)} className={`${inputCls} !min-h-[38px] !w-[140px]`}>
                          {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                        </select>
                      </td>
                      <td className={td}>
                        <button type="button" role="switch" aria-checked={m.active} aria-label={`${m.name} active`} disabled={me || busy} onClick={() => change(m, { active: !m.active }, `${m.name} is ${m.active ? "switched off" : "switched on"}`)} className={`relative h-[26px] w-[46px] flex-none cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${m.active ? "bg-[#0b0b0b]" : "bg-[#c4c4c4]"}`}>
                          <i className={`absolute top-[3px] size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.3)] transition-[left] ${m.active ? "left-[23px]" : "left-[3px]"}`} />
                        </button>
                      </td>
                      <td className={`${td} text-right`}><button type="button" className={smBtn} disabled={me} onClick={() => setDel(m)}>Remove</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
          <section className={cardCls}>
            <h2 className={`${headingCls} mb-3.5 text-2xl`}>Add member</h2>
            <label className={`${labelCls} mb-1.5 block`} htmlFor="t-name">Name</label>
            <input id="t-name" className={inputCls} value={nName} maxLength={60} onChange={(e) => { setNName(e.target.value); setErr(""); }} />
            <label className={`${labelCls} mt-3 mb-1.5 block`} htmlFor="t-email">Email</label>
            <input id="t-email" type="email" className={inputCls} value={nEmail} onChange={(e) => { setNEmail(e.target.value); setErr(""); }} />
            <label className={`${labelCls} mt-3 mb-1.5 block`} htmlFor="t-role">Role</label>
            <select id="t-role" className={inputCls} value={nRole} onChange={(e) => setNRole(e.target.value as Role)}>
              <option value="seo">SEO</option><option value="developer">Developer</option><option value="admin">Admin</option>
            </select>
            {err && <p role="alert" className="mt-3 rounded-[10px] bg-[#f0f0f0] px-3 py-2.5 text-[13px] font-medium">{err}</p>}
            <button type="button" disabled={busy} className={`${btnSolidCls} mt-4 w-full`} onClick={create}>Create member</button>
            {created && (
              <div className="mt-4 rounded-xl bg-[#0b0b0b] p-4 text-white">
                <div className="text-[11px] font-semibold tracking-[.08em] text-[#bdbdbd]">TEMPORARY PASSWORD (SHOWN ONCE)</div>
                <div className="my-2 font-mono text-[17px] font-semibold break-all">{created.password}</div>
                <button type="button" className={smBtn} onClick={() => { void navigator.clipboard?.writeText(created.password); setCopied(true); }}>{copied ? "Copied" : "Copy password"}</button>
                <p className="mt-2.5 text-xs text-[#bdbdbd]">Send it to {created.name}. They change it after the first login.</p>
              </div>
            )}
          </section>
          <section className={cardCls}>
            <h2 className={`${headingCls} mb-3 text-2xl`}>Who can do what</h2>
            <div className="flex flex-col gap-3.5 text-[13px] leading-normal">
              {([["admin", "Everything, including cost price and team."], ["seo", "Only the SEO title and description of products."], ["developer", "Sees the system, but phone numbers and addresses are hidden."]] as const).map(([r, t]) => (
                <div key={r}><span className={`inline-block rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[.05em] ${badge[r]}`}>{ROLE_LABEL[r]}</span><div className="mt-1.5">{t}</div></div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {del && (
        <>
          <button type="button" aria-label="Close" className="fixed inset-0 z-40 cursor-default bg-black/45" onClick={() => setDel(null)} />
          <div role="dialog" aria-label="Remove member" className="fixed top-[140px] left-1/2 z-50 w-[min(440px,92vw)] -translate-x-1/2 rounded-2xl bg-white p-[26px] shadow-[0_30px_80px_rgba(0,0,0,.35)]">
            <h2 className={`${headingCls} mb-2.5 text-[26px]`}>Remove {del.name}?</h2>
            <p className="mb-[22px] text-sm leading-[1.55] text-[#4a4a4a]">They cannot log in any more. Their past work stays in the history.</p>
            <div className="flex flex-wrap justify-end gap-2.5">
              <button type="button" className={btnCls} onClick={() => setDel(null)}>Keep member</button>
              <button type="button" disabled={busy} className={btnSolidCls} onClick={remove}>Remove</button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
