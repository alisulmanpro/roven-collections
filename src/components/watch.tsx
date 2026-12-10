import type { CSSProperties } from "react";
import type { WatchLook } from "@/lib/schemas";

type WatchProps = {
  look: WatchLook;
  label: string;
  className?: string;
  style?: CSSProperties;
};

/** Roven GMT watch drawing. Colours come from CSS variables so one drawing serves every style. */
export function Watch({ look, label, className, style }: WatchProps) {
  const vars = { "--acc": look.accent, "--dial": look.dial, "--ink": look.ink, ...style } as CSSProperties;
  return (
    <svg role="img" aria-label={label} viewBox="0 0 400 560" className={className} style={vars}>
      <path d="M140 0H260L254 152H146Z" fill="#171717" />
      <path d="M146 408H254L260 560H140Z" fill="#171717" />
      <path d="M154 6L158 144M246 6L242 144M158 416L154 554M242 416L246 554" stroke="#fff" strokeOpacity=".14" strokeWidth="1.6" strokeDasharray="5 6" fill="none" />
      <rect x="346" y="264" width="30" height="32" rx="6" className="wa" />
      <circle cx="200" cy="280" r="152" className="wa" />
      <circle cx="200" cy="280" r="141" fill="#0b0b0b" />
      <circle cx="200" cy="280" r="127" className="wd" />
      <circle cx="200" cy="280" r="118" fill="none" strokeWidth="5" strokeDasharray="1.6 10.76" transform="rotate(-90.4 200 280)" className="wk" />
      <circle cx="200" cy="280" r="100" fill="none" strokeWidth="18" strokeDasharray="6 46.36" transform="rotate(-91.7 200 280)" className="wk" />
      <circle cx="200" cy="280" r="100" fill="none" strokeWidth="24" strokeDasharray="10 147.08" transform="rotate(-92.9 200 280)" className="wk2" />
      <path d="M200 168L193 156H207Z" className="wa" />
      <text x="200" y="232" textAnchor="middle" fontFamily="var(--font-barlow), sans-serif" fontWeight="700" fontSize="24" letterSpacing="6" className="wi">ROVEN</text>
      <circle cx="200" cy="332" r="22" fill="#050505" stroke="#fff" strokeOpacity=".3" strokeWidth="1.5" />
      <path d="M200 332V318" stroke="#fff" strokeOpacity=".6" strokeWidth="2" />
      <g className="sec" transform="rotate(150 200 280)">
        <path d="M200 292V184" strokeWidth="2" className="wal" />
        <path d="M200 174L194 188H206Z" className="wa" />
      </g>
      <g transform="rotate(6 200 280)"><path d="M194 292L200 218L206 292Z" className="wi" /></g>
      <g transform="rotate(72 200 280)"><path d="M197 292L200 170L203 292Z" className="wi" /></g>
      <circle cx="200" cy="280" r="9" className="wa" />
      <circle cx="200" cy="280" r="3.5" fill="#0b0b0b" />
      <path d="M104 214A114 114 0 0 1 188 168" stroke="#fff" strokeOpacity=".16" strokeWidth="9" fill="none" strokeLinecap="round" />
    </svg>
  );
}
