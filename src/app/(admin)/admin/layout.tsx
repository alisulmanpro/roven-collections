import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Roven Admin" },
  robots: { index: false, follow: false },
};

/** Admin area: no shop header or footer, never indexed. */
export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="min-h-dvh bg-[#f3f3f3] font-sans text-[#0a0a0a]">{children}</div>;
}
