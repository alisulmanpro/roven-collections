"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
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
        router.replace("/admin");
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
      setError(
        res.status === 429
          ? "Too many tries. Please wait a few minutes and try again."
          : (data?.error?.message ?? "Could not log in. Try again."),
      );
    } catch {
      setError("No connection. Check your internet and try again.");
    }
    setBusy(false);
  }

  const field =
    "mt-1.5 w-full rounded-lg border border-[#d4d4d4] bg-white px-4 py-3 text-[15px] outline-none transition focus:border-[#0a0a0a] focus:ring-4 focus:ring-black/10";

  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-5">
      <label className="block text-sm font-medium">
        Email
        <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={field} placeholder="you@rovencollection.com" />
      </label>
      <label className="block text-sm font-medium">
        Password
        <span className="relative block">
          <input type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${field} pr-16`} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} className="absolute right-3 top-1/2 mt-[3px] -translate-y-1/2 text-xs font-semibold text-[#6b6b6b] hover:text-[#0a0a0a]">
            {show ? "Hide" : "Show"}
          </button>
        </span>
      </label>
      {error && (
        <p role="alert" className="rounded-lg border border-[#0a0a0a] bg-[#ededed] px-4 py-3 text-sm font-medium">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="w-full rounded-lg bg-[#0a0a0a] py-3.5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,.6)] transition hover:bg-[#262626] active:scale-[.99] disabled:opacity-60">
        {busy ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
}
