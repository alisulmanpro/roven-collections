"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const heading = "font-display font-semibold uppercase tracking-[.02em]";
const label = "mb-1.5 block text-[11px] font-semibold uppercase tracking-[.08em] text-[#6e6e6e]";
const input =
  "min-h-[42px] w-full rounded-[10px] border border-[#d2d2d2] bg-[#fafafa] px-3.5 py-2.5 text-sm text-[#0b0b0b] outline-none transition hover:border-[#8a8a8a] focus:border-[#0b0b0b] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0b]";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) {
      setError("Please type your email and password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        const data = (await res.json().catch(() => null)) as { user?: { name?: string } } | null;
        setName(data?.user?.name ?? "Admin");
        setBusy(false);
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
      setError(
        res.status === 429
          ? "Too many tries. Please wait a few minutes and try again."
          : res.status === 401
            ? "Wrong email or password. Try again."
            : (data?.error?.message ?? "Could not log in. Try again."),
      );
    } catch {
      setError("No connection. Check your internet and try again.");
    }
    setBusy(false);
  }

  if (name !== null) {
    return (
      <div className="py-3 text-center">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-[#0b0b0b] text-[26px] text-white" aria-hidden="true">&#10003;</div>
        <h1 className={`${heading} text-[34px]`}>Welcome back</h1>
        <p className="mb-[22px] mt-2 text-sm text-[#6e6e6e]">You are logged in as {name}.</p>
        <Link href="/admin" className="inline-flex min-h-12 w-full items-center justify-center rounded-[10px] border border-[#0b0b0b] bg-[#0b0b0b] text-[13px] font-medium text-white transition hover:bg-[#333]">
          Open dashboard
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div>
        <h1 className={`${heading} text-[40px]`}>Log in</h1>
        <p className="mt-1.5 text-sm text-[#6e6e6e]">Use the email your admin gave you.</p>
      </div>
      <div>
        <label className={label} htmlFor="e">Email</label>
        <input id="e" className={input} type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} />
      </div>
      <div>
        <label className={label} htmlFor="p">Password</label>
        <div className="relative">
          <input id="p" className={`${input} pr-[76px]`} type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} className="absolute right-3.5 top-3 text-[13px] font-semibold text-[#0b0b0b] underline">
            {show ? "Hide" : "Show"}
          </button>
        </div>
      </div>
      {error && (
        <div role="alert" className="rounded-lg border-l-4 border-[#0b0b0b] bg-[#f0f0f0] px-3.5 py-3 text-[13px] font-medium">{error}</div>
      )}
      <button type="submit" disabled={busy} className="min-h-12 w-full rounded-[10px] border border-[#0b0b0b] bg-[#0b0b0b] text-[13px] font-medium text-white transition hover:bg-[#333] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45">
        {busy ? "Logging in..." : "Log in"}
      </button>
      <p className="text-xs leading-normal text-[#6e6e6e]">Only people added by the admin can log in. Too many wrong tries lock the login for a few minutes.</p>
    </form>
  );
}
