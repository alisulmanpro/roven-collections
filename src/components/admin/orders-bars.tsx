"use client";

import { useState } from "react";
import { niceMax } from "./chart-utils";
import { Card, CardTitle } from "./ui";

export function OrdersBars({ data }: { data: { day: string; count: number }[] }) {
  const [hover, setHover] = useState(-1);
  const BW = 560, BH = 220, pl = 34, pb = 28;
  const max = niceMax(Math.max(...data.map((d) => d.count), 0));
  const bw = (BW - pl - 8) / data.length;
  const Y = (v: number) => BH - pb - (v / max) * (BH - pb - 30);
  const bars = data.map((d, i) => ({ ...d, x: pl + i * bw + 5, y: Y(d.count), w: bw - 10, cx: pl + i * bw + bw / 2 }));
  const grid = [0, 0.25, 0.5, 0.75, 1].map((g) => max * g);
  const b = hover >= 0 ? bars[hover] : null;

  return (
    <Card className="flex-[1_1_420px]">
      <CardTitle title="Orders per day" hint="Last 14 days" />
      <svg viewBox={`0 0 ${BW} ${BH}`} width="100%" role="img" aria-label="Bar chart of orders per day for the last 14 days" onMouseLeave={() => setHover(-1)} className="mt-2.5 block">
        {grid.map((g) => (
          <g key={g}>
            <line x1={pl} x2="552" y1={Y(g)} y2={Y(g)} stroke="#ececec" />
            <text x={pl - 8} y={Y(g) + 4} textAnchor="end" fontSize="11" fill="#6e6e6e">{Number.isInteger(g) ? g : g.toFixed(1)}</text>
          </g>
        ))}
        {bars.map((x, i) => (
          <g key={i}>
            <rect x={x.x} y={x.y} width={x.w} height={BH - pb - x.y} rx="5" fill={hover === i ? "#0b0b0b" : "#9a9a9a"} onMouseEnter={() => setHover(i)} />
            <text x={x.cx} y="212" textAnchor="middle" fontSize="11" fill="#6e6e6e">{x.day}</text>
          </g>
        ))}
        {b && (
          <g>
            <rect x={Math.min(Math.max(b.cx - 32, pl), BW - 72)} y={Math.max(b.y - 34, 2)} width="64" height="26" rx="8" fill="#0b0b0b" />
            <text x={Math.min(Math.max(b.cx, pl + 32), BW - 40)} y={Math.max(b.y - 34, 2) + 17} textAnchor="middle" fontSize="12" fontWeight="600" fill="#fff">{b.count} {b.count === 1 ? "order" : "orders"}</text>
          </g>
        )}
      </svg>
    </Card>
  );
}
