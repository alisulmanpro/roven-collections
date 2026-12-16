"use client";

import { useState } from "react";
import type { RangeKey, RangeStats } from "@/server/admin-stats";
import { niceMax, short } from "./chart-utils";
import { Card, CardTitle, cardCls, headingCls, labelCls, rs } from "./ui";

const KEYS: RangeKey[] = ["7", "30", "90"];
const delta = (d: number | null) => (d === null ? "-" : `${d > 0 ? "+" : ""}${d}%`);

function Kpi({ label, value, change, note, dark }: { label: string; value: string; change: string; note: string; dark?: boolean }) {
  return (
    <div className={`${cardCls} flex-[1_1_220px] ${dark ? "border-black bg-[linear-gradient(155deg,#2a2a2a_0%,#0b0b0b_55%,#000_100%)] text-white" : ""}`}>
      <div className="flex items-center justify-between">
        <span className={`${labelCls} !text-inherit opacity-65`}>{label}</span>
        <span className="rounded-full bg-[rgba(127,127,127,.18)] px-[9px] py-[3px] text-xs font-semibold">{change}</span>
      </div>
      <div className={`${headingCls} !normal-case my-3 mb-1 text-[44px] leading-[1.1]`}>{value}</div>
      <div className="text-[13px] opacity-65">{note}</div>
    </div>
  );
}

/** KPI cards and the sales line chart. The 7D / 30D / 90D tabs change both. `children` sits beside the chart. */
export function SalesOverview({ ranges, waiting, children }: { ranges: Record<RangeKey, RangeStats>; waiting: number; children?: React.ReactNode }) {
  const [range, setRange] = useState<RangeKey>("30");
  const [hover, setHover] = useState(-1);
  const R = ranges[range];
  const n = R.values.length;

  const W = 720, H = 260, pl = 48, pr = 28, pt = 16, pb = 34;
  const max = niceMax(Math.max(...R.values, 0));
  const X = (i: number) => pl + (n === 1 ? 0 : (i * (W - pl - pr)) / (n - 1));
  const Y = (v: number) => H - pb - (v / max) * (H - pb - pt);
  const pts = R.values.map((v, i) => [X(i), Y(v)] as const);
  const line = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${pl},${H - pb} ${line} ${X(n - 1).toFixed(1)},${H - pb}`;
  const grid = [0, 0.25, 0.5, 0.75, 1].map((g) => ({ y: Y(max * g), label: short(max * g) }));
  const xi = [...new Set([0, Math.round((n - 1) / 4), Math.round((n - 1) / 2), Math.round((3 * (n - 1)) / 4), n - 1])];
  const step = (W - pl - pr) / Math.max(n - 1, 1);
  const hv = hover >= 0 && hover < n ? hover : -1;
  const tip = hv >= 0 ? { x: pts[hv][0], y: pts[hv][1], tx: Math.min(Math.max(pts[hv][0] - 66, pl), W - pr - 132), ty: Math.max(pts[hv][1] - 62, 4) } : null;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-stretch gap-5">
        <Kpi dark label="Revenue (delivered)" value={rs(R.revenue)} change={delta(R.revenueDelta)} note={R.note} />
        <Kpi label="Orders" value={String(R.orders)} change={delta(R.ordersDelta)} note={R.note} />
        <Kpi label="Average order" value={rs(R.average)} change={delta(R.averageDelta)} note={R.note} />
        <Kpi label="Waiting for a call" value={String(waiting)} change="Today" note="New orders not confirmed" />
      </div>
      <div className="mb-5 flex flex-wrap gap-5">
      <Card className="flex-[2_1_560px]">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-3">
          <CardTitle title="Sales" hint="Daily sales in rupees. Hover the chart for details." />
          <div role="group" aria-label="Date range" className="inline-flex flex-wrap gap-1 rounded-xl bg-[#ebebeb] p-1">
            {KEYS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => { setRange(k); setHover(-1); }}
                aria-pressed={range === k}
                className={`min-h-10 whitespace-nowrap rounded-lg px-4 text-[13px] font-medium transition ${range === k ? "bg-[#0b0b0b] text-white" : "text-[#4a4a4a] hover:bg-[#ececec]"}`}
              >
                {k}D
              </button>
            ))}
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Line chart of sales over the selected period" onMouseLeave={() => setHover(-1)} className="mt-3 block">
          <defs>
            <linearGradient id="sales-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b0b0b" stopOpacity=".24" />
              <stop offset="1" stopColor="#0b0b0b" stopOpacity="0" />
            </linearGradient>
          </defs>
          {grid.map((g) => (
            <g key={g.label + g.y}>
              <line x1={pl} x2={W - pr + 20} y1={g.y} y2={g.y} stroke="#ececec" />
              <text x={pl - 8} y={g.y + 4} textAnchor="end" fontSize="11" fill="#6e6e6e">{g.label}</text>
            </g>
          ))}
          <polygon points={area} fill="url(#sales-area)" />
          <polyline points={line} fill="none" stroke="#0b0b0b" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          {xi.map((i) => (
            <text key={i} x={X(i)} y="252" textAnchor="middle" fontSize="11" fill="#6e6e6e">{R.labels[i]}</text>
          ))}
          {tip && (
            <g>
              <line x1={tip.x} x2={tip.x} y1="16" y2="226" stroke="#0b0b0b" strokeDasharray="3 4" />
              <circle cx={tip.x} cy={tip.y} r="6" fill="#fff" stroke="#0b0b0b" strokeWidth="3" />
              <rect x={tip.tx} y={tip.ty} width="132" height="46" rx="10" fill="#0b0b0b" />
              <text x={tip.tx + 12} y={tip.ty + 18} fontSize="11" fill="#bdbdbd">{R.labels[hv]}</text>
              <text x={tip.tx + 12} y={tip.ty + 37} fontSize="15" fontWeight="600" fill="#fff">{rs(R.values[hv])}</text>
            </g>
          )}
          {R.values.map((_, i) => (
            <rect key={i} x={X(i) - step / 2} y="16" width={step} height="210" fill="transparent" onMouseEnter={() => setHover(i)} />
          ))}
        </svg>
        {R.values.every((v) => v === 0) && <p className="mt-2 text-center text-[13px] text-[#6e6e6e]">No sales in this period yet.</p>}
      </Card>
      {children}
      </div>
    </>
  );
}
