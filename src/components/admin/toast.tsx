"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const Ctx = createContext<(message: string) => void>(() => {});

/** Small black message at the bottom right. Use `useToast()` in any admin client component. */
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 2600);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <Ctx.Provider value={show}>
      {children}
      {msg && (
        <div role="status" className="fixed bottom-7 right-7 z-[60] rounded-xl bg-[#0b0b0b] px-5 py-3.5 text-sm font-medium text-white shadow-[0_12px_40px_rgba(0,0,0,.35)]">
          {msg}
        </div>
      )}
    </Ctx.Provider>
  );
}
