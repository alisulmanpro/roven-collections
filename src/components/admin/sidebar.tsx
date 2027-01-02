import { NavLinks } from "./nav-links";

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
const ROLE: Record<string, string> = { admin: "Admin", seo: "SEO", developer: "Developer" };

/** Sidebar content. It fills the screen height; the user card sits at the very bottom. */
export function SidebarBody({ user, badges, onNavigate }: { user: { name: string; role: string }; badges?: Record<string, number>; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#141414] to-[#070707] pb-[18px] pt-[26px] text-white">
      <div className="flex items-center gap-3 px-6 pb-[26px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/roven-mark.png" alt="Roven Collection logo" width={46} className="block w-[46px] [filter:brightness(0)_invert(1)]" />
        <div>
          <div className="font-display text-[22px] font-bold leading-none tracking-[.1em]">ROVEN</div>
          <div className="mt-[5px] text-[10px] font-medium tracking-[.28em] text-[#a8a8a8]">COLLECTIONS</div>
        </div>
      </div>
      <div className="px-[26px] pb-2 text-[10px] font-semibold tracking-[.16em] text-[#7a7a7a]">MENU</div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <NavLinks role={user.role} badges={badges} onNavigate={onNavigate} />
      </div>
      <div className="mx-3.5 mt-4 flex shrink-0 items-center gap-3 rounded-xl bg-white/[.07] p-3.5">
        <div className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-[#0b0b0b]">{initials(user.name)}</div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{user.name}</div>
          <div className="text-xs text-[#a8a8a8]">{ROLE[user.role] ?? user.role}</div>
        </div>
      </div>
    </div>
  );
}
