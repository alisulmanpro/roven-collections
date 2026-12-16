import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomersTable } from "@/components/admin/people/customers-table";
import { PageHeader } from "@/components/admin/ui";
import { getCustomerRows } from "@/server/admin-people-view";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Customers" };
export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const user = (await getSessionUser())!;
  if (user.role === "seo") notFound();
  const rows = await getCustomerRows(user);
  return (
    <>
      <PageHeader title="Customers" subtitle="People who ordered, found by phone number" />
      <CustomersTable rows={rows} role={user.role} />
    </>
  );
}
