import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessagesPanel } from "@/components/admin/messages/messages-panel";
import { PageHeader } from "@/components/admin/ui";
import { getSessionUser } from "@/server/auth";
import { listMessages } from "@/server/contact";

export const metadata: Metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const user = (await getSessionUser())!;
  if (user.role !== "admin") notFound();
  const filter = (await searchParams).show === "all" ? "all" : "new";
  const rows = (await listMessages(filter)).map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
  return (
    <>
      <PageHeader title="Messages" subtitle="Sent from the Contact page: collabs, orders, questions" />
      <MessagesPanel key={filter} rows={rows} filter={filter} />
    </>
  );
}
