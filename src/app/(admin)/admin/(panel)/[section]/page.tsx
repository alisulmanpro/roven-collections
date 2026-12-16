import { notFound } from "next/navigation";
import { NAV } from "@/components/admin/icons";
import { PageHeader, Card } from "@/components/admin/ui";

/** Placeholder for screens that are designed but not built yet. A real page with the same name replaces it. */
export default async function ComingSoon({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const item = NAV.find((n) => n.href === `/admin/${section}`);
  if (!item) notFound();
  return (
    <>
      <PageHeader title={item.label} subtitle="This screen is coming next." />
      <Card className="py-14 text-center text-sm text-[#6e6e6e]">Not built yet.</Card>
    </>
  );
}
