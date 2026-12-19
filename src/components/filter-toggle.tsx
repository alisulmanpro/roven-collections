"use client";

import { useState, type ReactNode } from "react";
import { FilterIcon } from "./icons";

/** The filter button next to a heading. The category chips (children) show only after you press it. */
export function FilterToggle({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="catalogue-filters" aria-label="Filter by category" className={`flex size-12 flex-none cursor-pointer items-center justify-center rounded-full border transition ${open ? "border-ink bg-ink text-white" : "border-[#d1d1d1] bg-white text-ink hover:border-ink"}`}>
        <FilterIcon size={22} />
      </button>
      <div id="catalogue-filters" hidden={!open} className="mt-5 basis-full">{children}</div>
    </>
  );
}
