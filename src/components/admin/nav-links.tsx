"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, navIcons } from "./icons";

/** Sidebar menu. Highlights the page you are on. `badges` shows counts, e.g. { orders: 7 }. */
export function NavLinks({ role, badges = {}, onNavigate }: { role?: string; badges?: Record<string, number>; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex flex-col">
      {NAV.filter((item) => !item.roles || (role !== undefined && item.roles.includes(role))).map((item) => {
        const on = item.href === "/admin" ? path === "/admin" : path.startsWith(item.href);
        const badge = badges[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={on ? "page" : undefined}
            className={`mx-3 my-0.5 flex min-h-11 items-center gap-3 rounded-[10px] px-3.5 py-[11px] text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${on ? "bg-white text-[#0b0b0b]" : "text-[#c9c9c9] hover:bg-white/10 hover:text-white"}`}
          >
            {navIcons[item.icon]}
            {item.label}
            {badge ? <span className="ml-auto rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white">{badge}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
