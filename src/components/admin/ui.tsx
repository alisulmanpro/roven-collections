import type { ReactNode } from "react";

/** Shared admin building blocks. Black, white and greys only. */
export const cardCls =
  "min-w-0 rounded-[14px] border border-[#e6e6e6] bg-white p-[22px] shadow-[0_1px_2px_rgba(0,0,0,.05),0_12px_32px_rgba(0,0,0,.05)]";
export const btnCls =
  "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] border border-[#d2d2d2] bg-white px-4 py-2.5 text-[13px] font-medium text-[#0b0b0b] transition hover:border-[#0b0b0b] hover:bg-[#f0f0f0] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0b]";
export const btnSolidCls = `${btnCls} !border-[#0b0b0b] !bg-[#0b0b0b] !text-white hover:!bg-[#333]`;
export const headingCls = "font-display font-semibold uppercase tracking-[.02em]";
export const labelCls = "text-[11px] font-semibold uppercase tracking-[.08em] text-[#6e6e6e]";

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <section className={`${cardCls} ${className}`}>{children}</section>;
}

export function CardTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div>
      <h2 className={`${headingCls} text-2xl`}>{title}</h2>
      {hint && <p className="text-[13px] text-[#6e6e6e]">{hint}</p>}
    </div>
  );
}

/** Title row at the top of every admin page. */
export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className={`${headingCls} text-[46px] leading-none`}>{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-[#6e6e6e]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

const BADGE: Record<string, string> = {
  new: "border-[#0b0b0b] bg-white text-[#0b0b0b]",
  confirmed: "border-[#e4e4e4] bg-[#e4e4e4] text-[#0b0b0b]",
  shipped: "border-[#5c5c5c] bg-[#5c5c5c] text-white",
  delivered: "border-[#0b0b0b] bg-[#0b0b0b] text-white",
  cancelled: "border-[#d2d2d2] bg-[#f0f0f0] text-[#6e6e6e] line-through",
  returned: "border-[#d2d2d2] bg-[#f0f0f0] text-[#6e6e6e] line-through",
};

export function Badge({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[.05em] ${BADGE[tone] ?? BADGE.new}`}>
      {children}
    </span>
  );
}

export const STATUS_LABEL: Record<string, string> = {
  new: "New", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled", returned: "Returned",
};

export const rs = (n: number) => `Rs ${Math.round(n).toLocaleString("en-US")}`;
