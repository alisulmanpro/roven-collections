"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/v1/auth/logout", { method: "POST" });
        router.replace("/admin/login");
      }}
      className="mt-6 rounded-lg bg-[#0a0a0a] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#262626] disabled:opacity-60"
    >
      {busy ? "Logging out..." : "Log out"}
    </button>
  );
}
