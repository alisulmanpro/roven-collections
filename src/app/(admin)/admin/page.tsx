import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/auth";
import { LogoutButton } from "./logout-button";

export const dynamic = "force-dynamic";

/** Placeholder until the dashboard is built. Sends logged-out visitors to the login page. */
export default async function AdminHome() {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-[0_10px_40px_-12px_rgba(0,0,0,.18)]">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide">Welcome, {user.name}</h1>
        <p className="mt-2 text-sm text-[#6b6b6b]">Dashboard is coming next.</p>
        <LogoutButton />
      </div>
    </main>
  );
}
