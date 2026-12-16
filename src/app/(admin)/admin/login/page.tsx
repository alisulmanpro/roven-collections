import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };
export const dynamic = "force-dynamic";

const MARK = "/brand/roven-mark.png";
const WHITE = "[filter:brightness(0)_invert(1)]";

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/admin");
  return (
    <main className="flex min-h-dvh flex-wrap bg-[#f3f3f3]">
      <aside className="relative hidden flex-[1_1_440px] flex-col justify-between overflow-hidden bg-[radial-gradient(120%_90%_at_20%_10%,#3a3a3a_0%,#111_45%,#000_100%)] p-[52px] text-white lg:flex">
        <div className="flex items-center gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MARK} alt="Roven Collections logo" width={64} className={`w-16 ${WHITE}`} />
          <div>
            <div className="font-display text-[28px] font-bold leading-none tracking-[.12em]">ROVEN</div>
            <div className="mt-1.5 text-[11px] font-medium tracking-[.3em] text-[#bdbdbd]">COLLECTIONS</div>
          </div>
        </div>
        <div>
          <p className="font-display text-[clamp(64px,8vw,110px)] font-bold uppercase leading-[.9] tracking-[.02em]">
            Admin<br />panel
          </p>
          <p className="mt-5 max-w-[380px] text-[15px] leading-[1.6] text-[#bdbdbd]">Orders, products and customers in one calm place.</p>
        </div>
        <div className="flex gap-7 text-[13px] text-[#9a9a9a]">
          <span>Cash on delivery</span>
          <span>Free tools only</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={MARK} alt="" aria-hidden="true" width={520} className={`pointer-events-none absolute -bottom-[60px] -right-40 w-[520px] opacity-[.06] ${WHITE}`} />
      </aside>
      <section className="flex flex-[1_1_440px] items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-[420px] rounded-[14px] border border-[#e6e6e6] bg-white p-[34px] shadow-[0_1px_2px_rgba(0,0,0,.05),0_12px_32px_rgba(0,0,0,.05)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MARK} alt="Roven Collections" width={64} className="mb-6 w-14 lg:hidden" />
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
