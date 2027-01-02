import { redirect } from "next/navigation";
import { AdminQueryProvider } from "@/components/admin/query-provider";
import { ToastProvider } from "@/components/admin/toast";
import { MobileDrawer } from "@/components/admin/mobile-drawer";
import { SidebarBody } from "@/components/admin/sidebar";
import { db } from "@/lib/db";
import { getSessionUser } from "@/server/auth";

export const dynamic = "force-dynamic";

/**
 * Shell for every admin screen (not the login page).
 * The sidebar fills the screen height and never scrolls with the page; only <main> scrolls.
 * `topbar` is a parallel route (@topbar), so it loads on its own without blocking the page.
 */
export default async function PanelLayout({ children, topbar }: { children: React.ReactNode; topbar: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  const [waiting, newMessages] = await Promise.all([
    db().order.count({ where: { isTest: false, status: "new" } }),
    user.role === "admin" ? db().contactMessage.count({ where: { handled: false } }) : Promise.resolve(0),
  ]);
  const badges = waiting || newMessages ? { ...(waiting && { orders: waiting }), ...(newMessages && { messages: newMessages }) } : undefined;

  return (
    <AdminQueryProvider>
    <ToastProvider>
    <div className="flex h-dvh overflow-hidden">
      <aside className="hidden h-full w-[248px] shrink-0 lg:block">
        <SidebarBody user={user} badges={badges} />
      </aside>
      <MobileDrawer>
        <SidebarBody user={user} badges={badges} />
      </MobileDrawer>
      <main className="h-full min-w-0 flex-1 overflow-y-auto px-5 pb-14 pt-[22px] sm:px-9">
        {topbar}
        {children}
      </main>
    </div>
    </ToastProvider>
    </AdminQueryProvider>
  );
}
