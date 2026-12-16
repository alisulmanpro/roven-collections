import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TeamPanel } from "@/components/admin/people/team-panel";
import { PageHeader } from "@/components/admin/ui";
import { listUsers } from "@/server/admin-users";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Team" };
export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const user = (await getSessionUser())!;
  if (user.role !== "admin") notFound();
  const members = (await listUsers()).map((m) => ({ id: m.id, name: m.name, email: m.email, role: m.role, active: m.active }));
  return (
    <>
      <PageHeader title="Team" subtitle="Who can log in and what they can change" />
      <TeamPanel members={members} meId={user.id} />
    </>
  );
}
