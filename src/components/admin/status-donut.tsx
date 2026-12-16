"use client";

import { useState } from "react";
import type { StatusRow } from "@/server/admin-stats";
import { Card, CardTitle, STATUS_LABEL, headingCls } from "./ui";

const FILL: Record<string, string> = {
  new: "#0b0b0b", confirmed: "#3f3f3f", shipped: "#7a7a7a", delivered: "#b8b8b8", cancelled: "#e0e0e0", returned: "#cfcfcf",
};

export function StatusDonut({ rows }: { rows: StatusRow[] }) {
  const [seg, setSeg] = useState(-1);
  const total = rows.reduce((s, r) => s + r.count, 0);
  const C = 2 * Math.PI * 60;
  const arcs = rows.map((r, i) => {
    const before = rows.slice(0, i).reduce((sum, x) => sum + x.count, 0);
    const L = (C * r.count) / total;
    return { fill: FILL[r.status], w: seg === i ? 34 : 26, dash: `${Math.max(L - 2, 0.1).toFixed(1)} ${(C - L + 2).toFixed(1)}`, off: (-(C * before) / total).toFixed(1) };
  });
  const big = seg >= 0 ? `${Math.round((rows[seg].count / total) * 100)}%` : String(total);
  const small = seg >= 0 ? STATUS_LABEL[rows[seg].status].toUpperCase() : "ORDERS";

  return (
    <Card className="flex-[1_1_330px]">
      <CardTitle title="Orders by status" hint="Last 30 days. Hover a status to focus it." />
      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-5">
        {total === 0 ? (
          <p className="py-10 text-sm text-[#6e6e6e]">No orders yet.</p>
        ) : (
          <>
            <svg viewBox="0 0 170 170" width="170" height="170" role="img" aria-label="Donut chart of orders by status" className="flex-none">
              {arcs.map((a, i) => (
                <circle key={rows[i].status} cx="85" cy="85" r="60" fill="none" stroke={a.fill} strokeWidth={a.w} strokeDasharray={a.dash} strokeDashoffset={a.off} transform="rotate(-90 85 85)" />
              ))}
              <text x="85" y="86" textAnchor="middle" fontSize="30" fontWeight="700" className={headingCls} fill="#0b0b0b">{big}</text>
              <text x="85" y="106" textAnchor="middle" fontSize="11" fill="#6e6e6e">{small}</text>
            </svg>
            <div className="flex flex-[1_1_150px] flex-col gap-1.5">
              {rows.map((r, i) => (
                <button
                  key={r.status}
                  type="button"
                  onMouseEnter={() => setSeg(i)}
                  onMouseLeave={() => setSeg(-1)}
                  onFocus={() => setSeg(i)}
                  onBlur={() => setSeg(-1)}
                  className={`flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium transition ${seg === i ? "bg-[#0b0b0b] text-white" : "text-[#4a4a4a] hover:bg-[#ececec]"}`}
                >
                  <svg width="14" height="14" aria-hidden="true"><rect width="14" height="14" rx="4" fill={FILL[r.status]} stroke="#0b0b0b" strokeOpacity=".25" /></svg>
                  <span className="flex-1">{STATUS_LABEL[r.status]}</span>
                  <b>{Math.round((r.count / total) * 100)}%</b>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
