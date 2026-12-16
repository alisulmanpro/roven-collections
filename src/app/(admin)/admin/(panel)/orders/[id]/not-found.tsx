import Link from "next/link";
import { Card, PageHeader, btnCls } from "@/components/admin/ui";

export default function OrderNotFound() {
  return (
    <>
      <PageHeader title="Order not found" subtitle="This order number does not exist." />
      <Card className="py-12 text-center"><Link href="/admin/orders" className={btnCls}>Back to orders</Link></Card>
    </>
  );
}
