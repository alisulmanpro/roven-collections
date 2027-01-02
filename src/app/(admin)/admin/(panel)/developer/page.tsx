import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DevPanel } from "@/components/admin/dev/dev-panel";
import { PageHeader } from "@/components/admin/ui";
import { getHealth, listAudit } from "@/server/admin-dev";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Developer" };
export const dynamic = "force-dynamic";

export default async function DeveloperPage() {
  const user = (await getSessionUser())!;
  if (user.role !== "admin" && user.role !== "developer") notFound();
  const [health, audit] = await Promise.all([getHealth(), listAudit({})]);
  return (
    <>
      <PageHeader title="Developer" subtitle="Site health, host settings, cache and who changed what" />
      <DevPanel health={health} audit={audit} />
    </>
  );
}
