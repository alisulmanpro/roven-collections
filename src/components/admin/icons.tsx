const base = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const navIcons = {
  dashboard: <svg {...base}><path d="M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z" /></svg>,
  orders: <svg {...base}><path d="M6 2h12v20l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" /></svg>,
  customers: <svg {...base}><circle cx="9" cy="8" r="4" /><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 010 8M22 21c0-3-2-5-4-5.5" /></svg>,
  products: <svg {...base}><circle cx="12" cy="12" r="7" /><path d="M12 8v4l3 2M9 2h6M9 22h6" /></svg>,
  news: <svg {...base}><path d="M3 11l14-6v14L3 13zM7 14l1.5 6h3L10 15M20 9v6" /></svg>,
  team: <svg {...base}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /></svg>,
  messages: <svg {...base}><path d="M3 5h18v12H8l-5 4z" /><path d="M7 10h10M7 13h6" /></svg>,
  seo: <svg {...base}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21M8 10.5h5M10.5 8v5" /></svg>,
  developer: <svg {...base}><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16" /></svg>,
  settings: <svg {...base}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>,
} as const;

type NavItem = { href: string; label: string; icon: keyof typeof navIcons; roles?: readonly string[] };

/** Sidebar menu. `roles` limits who sees an item; items without it show for everyone (the page itself still checks). */
export const NAV: readonly NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/orders", label: "Orders", icon: "orders" },
  { href: "/admin/customers", label: "Customers", icon: "customers" },
  { href: "/admin/products", label: "Products", icon: "products" },
  { href: "/admin/news", label: "News", icon: "news" },
  { href: "/admin/messages", label: "Messages", icon: "messages", roles: ["admin"] },
  { href: "/admin/seo", label: "SEO", icon: "seo", roles: ["admin", "seo"] },
  { href: "/admin/developer", label: "Developer", icon: "developer", roles: ["admin", "developer"] },
  { href: "/admin/team", label: "Team", icon: "team" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];
