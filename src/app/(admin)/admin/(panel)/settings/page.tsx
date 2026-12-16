import type { Metadata } from "next";
import { SettingsPanel } from "@/components/admin/people/settings-panel";
import { PageHeader } from "@/components/admin/ui";
import { getSettingsView } from "@/server/admin-people-view";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = (await getSessionUser())!;
  const view = user.role === "admin" ? await getSettingsView() : null;
  return (
    <>
      <PageHeader title="Settings" subtitle={view ? "Website text, categories and your account" : "Your account"} />
      <SettingsPanel name={user.name} view={view} />
    </>
  );
}
