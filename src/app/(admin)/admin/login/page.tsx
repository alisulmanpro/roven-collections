import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/admin");
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-[#1c1c1c] via-[#0a0a0a] to-[#000] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 size-[360px] rounded-full border border-white/10" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/roven-mark.png" alt="Roven Collection" width={168} height={112} className="relative w-32 [filter:brightness(0)_invert(1)]" />
        <div className="relative">
          <p className="font-display text-6xl font-bold uppercase leading-[.95] tracking-wide">Roven<br />Collection</p>
          <p className="mt-5 max-w-sm text-[15px] leading-7 text-white/60">Orders, products and customers in one place. Team members only.</p>
        </div>
        <p className="relative text-xs tracking-[.18em] text-white/40">ADMIN PANEL</p>
      </aside>
      <section className="grid place-items-center px-6 py-12">
        <div className="w-full max-w-[400px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/roven-mark.png" alt="Roven Collection" width={168} height={112} className="mb-8 w-24 lg:hidden" />
          <h1 className="font-display text-4xl font-bold uppercase tracking-wide">Welcome back</h1>
          <p className="mt-2 text-sm text-[#6b6b6b]">Log in to manage the shop.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
