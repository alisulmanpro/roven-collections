"use client";

import { useState, type ReactNode } from "react";

/** Phones and small tablets: the sidebar slides in from the left. */
export function MobileDrawer({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="fixed left-4 top-[22px] z-30 flex size-11 items-center justify-center rounded-[10px] border border-[#d2d2d2] bg-white"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
      {open && (
        <>
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/45" />
          <div className="fixed inset-y-0 left-0 z-50 w-[270px] shadow-[20px_0_60px_rgba(0,0,0,.35)]" onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
            {children}
          </div>
        </>
      )}
    </div>
  );
}
