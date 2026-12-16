import Link from "next/link";
import type { Metadata } from "next";
import { OrdersBars } from "@/components/admin/orders-bars";
import { SalesOverview } from "@/components/admin/sales-overview";
import { StatusDonut } from "@/components/admin/status-donut";
import { Badge, Card, CardTitle, PageHeader, STATUS_LABEL, btnCls, btnSolidCls, headingCls, rs } from "@/components/admin/ui";
import { getDashboardData } from "@/server/admin-stats";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const BAR = ["#0b0b0b", "#3f3f3f", "#6a6a6a", "#8f8f8f", "#b0b0b0"];
const th = "whitespace-nowrap border-b border-[#e6e6e6] bg-[#fafafa] px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[.08em] text-[#6e6e6e]";
const td = "border-b border-[#efefef] px-4 py-3.5 align-middle";

export default async function DashboardPage() {
  const d = await getDashboardData();
  const topSold = Math.max(...d.best.map((b) => b.sold), 1);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Sales and orders at a glance"
        actions={
          <>
            <Link className={btnCls} href="/admin/orders">Export CSV</Link>
            <Link className={btnSolidCls} href="/admin/products">Add product</Link>
          </>
        }
      />
      <SalesOverview ranges={d.ranges} waiting={d.waiting}>
        <StatusDonut rows={d.statuses} />
      </SalesOverview>

      <div className="mb-5 flex flex-wrap gap-5">
        <OrdersBars data={d.perDay} />
        <Card className="flex-[1_1_360px]">
          <CardTitle title="Best sellers" hint="Units sold in the last 30 days" />
          <div className="mt-4 flex flex-col gap-4">
            {d.best.length === 0 && <p className="text-sm text-[#6e6e6e]">No sales yet.</p>}
            {d.best.map((p, i) => (
              <div key={p.name}>
                <div className="mb-[7px] flex justify-between text-[13px] font-medium">
                  <span>{p.name}</span>
                  <span className="text-[#6e6e6e]">{p.sold} sold</span>
                </div>
                <svg viewBox="0 0 100 8" width="100%" height="10" preserveAspectRatio="none" aria-hidden="true" className="block">
                  <rect width="100" height="8" rx="4" fill="#ececec" />
                  <rect width={(p.sold / topSold) * 100} height="8" rx="4" fill={BAR[i]} />
                </svg>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap gap-5">
        <Card className="flex-[2_1_560px] !px-0 !pb-1.5">
          <div className="flex items-center justify-between px-[22px] pb-3.5">
            <h2 className={`${headingCls} text-2xl`}>Latest orders</h2>
            <Link href="/admin/orders" className="text-[13px] font-semibold">See all orders</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Product</th>
                  <th className={`${th} text-right`}>Total</th><th className={th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {d.latest.length === 0 && (
                  <tr><td className={`${td} text-[#6e6e6e]`} colSpan={5}>No orders yet.</td></tr>
                )}
                {d.latest.map((o) => (
                  <tr key={o.id} className="transition hover:bg-[#f7f7f7]">
                    <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-semibold">{o.id}</Link><div className="text-xs text-[#6e6e6e]">{o.date}</div></td>
                    <td className={td}>{o.name}</td>
                    <td className={td}>{o.product}</td>
                    <td className={`${td} whitespace-nowrap text-right`}>{rs(o.total)}</td>
                    <td className={td}><Badge tone={o.status}>{STATUS_LABEL[o.status]}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card className="flex-[1_1_320px] !px-0 !pb-1.5">
          <h2 className={`${headingCls} px-[22px] pb-3.5 text-2xl`}>Low stock</h2>
          <table className="w-full border-collapse text-sm">
            <thead><tr><th className={th}>Product</th><th className={`${th} text-right`}>Left</th></tr></thead>
            <tbody>
              {d.low.length === 0 && <tr><td className={`${td} text-[#6e6e6e]`} colSpan={2}>All watches have enough stock.</td></tr>}
              {d.low.map((l) => (
                <tr key={l.name + l.colour} className="transition hover:bg-[#f7f7f7]">
                  <td className={td}><b>{l.name}</b><div className="text-xs text-[#6e6e6e]">{l.colour}</div></td>
                  <td className={`${td} text-right`}><Badge tone={l.left === 0 ? "delivered" : l.left < 3 ? "shipped" : "confirmed"}>{l.left === 0 ? "Out" : `${l.left} left`}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-[22px] py-3.5"><Link href="/admin/products" className={`${btnCls} !min-h-[34px] !px-3 !py-1.5 !text-xs`}>Manage stock</Link></div>
        </Card>
      </div>
    </>
  );
}
