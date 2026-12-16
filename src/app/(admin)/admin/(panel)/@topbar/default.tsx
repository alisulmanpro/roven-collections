import { Topbar, type Note } from "@/components/admin/topbar";
import { db } from "@/lib/db";
import { getSessionUser } from "@/server/auth";
import { rs } from "@/components/admin/ui";

/** Top bar slot. Reads what the bell needs from the database. */
export default async function TopbarSlot() {
  const user = await getSessionUser();
  if (!user) return null;
  const [waiting, newest, low] = await Promise.all([
    db().order.count({ where: { isTest: false, status: "new" } }),
    db().order.findFirst({ where: { isTest: false, status: "new" }, orderBy: { createdAt: "desc" }, select: { id: true, shipName: true, subtotal: true, total: true } }),
    db().productColour.findFirst({ where: { stock: { lte: 3 }, product: { active: true } }, orderBy: { stock: "asc" }, select: { name: true, stock: true, product: { select: { name: true } } } }),
  ]);
  const notes: Note[] = [];
  if (newest) notes.push({ title: `New order RC-${newest.id + 1000}`, text: `${newest.shipName} · ${rs(newest.total ?? newest.subtotal)}`, href: "/admin/orders" });
  if (low) notes.push({ title: `Low stock: ${low.product.name}`, text: `${low.name} has ${low.stock} left`, href: "/admin/products" });
  if (waiting > 1) notes.push({ title: `${waiting} orders wait for a call`, text: "Confirm them today", href: "/admin/orders" });
  return <Topbar userName={user.name} notes={notes} />;
}
