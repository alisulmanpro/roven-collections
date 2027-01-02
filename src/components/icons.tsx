type IconProps = { size?: number; className?: string };

function Svg({ size = 20, className, children, viewBox = "0 0 24 24" }: IconProps & { children: React.ReactNode; viewBox?: string }) {
  return (
    <svg width={size} height={size} viewBox={viewBox} aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.6 } as const;

export const ArrowUpRight = (p: IconProps) => (<Svg {...p}><path d="M5 19L19 5M9 5h10v10" {...s} /></Svg>);
export const ArrowLeft = (p: IconProps) => (<Svg {...p}><path d="M15 5L8 12l7 7" {...s} /></Svg>);
export const ArrowRight = (p: IconProps) => (<Svg {...p}><path d="M9 5l7 7-7 7" {...s} /></Svg>);
export const Search = (p: IconProps) => (<Svg {...p}><circle cx="10.5" cy="10.5" r="6.5" {...s} /><path d="M15.5 15.5L21 21" {...s} /></Svg>);
export const Check = (p: IconProps) => (<Svg {...p}><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="2" /></Svg>);
export const Star = (p: IconProps) => (<Svg {...p} viewBox="0 0 20 20"><path d="M10 0L11.6 8.4L20 10L11.6 11.6L10 20L8.4 11.6L0 10L8.4 8.4Z" fill="currentColor" /></Svg>);
export const CashIcon = (p: IconProps) => (<Svg {...p}><rect x="3" y="6" width="18" height="12" {...s} /><circle cx="12" cy="12" r="3" {...s} /></Svg>);
export const TruckIcon = (p: IconProps) => (<Svg {...p}><path d="M2 6h12v10H2zM14 9h4l3 3v4h-7" {...s} /><circle cx="7" cy="17.5" r="2" {...s} /><circle cx="17" cy="17.5" r="2" {...s} /></Svg>);
export const ChatIcon = (p: IconProps) => (<Svg {...p}><path d="M4 5h16v11H10l-5 4v-4H4z" {...s} /><path d="M8 10h8M8 13h5" {...s} /></Svg>);
export const ReturnIcon = (p: IconProps) => (<Svg {...p}><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4" {...s} /></Svg>);
export const TagIcon = (p: IconProps) => (<Svg {...p}><path d="M3 12V4h8l10 10-8 8z" {...s} /><circle cx="7.5" cy="8.5" r="1.3" {...s} /></Svg>);
export const FilterIcon = (p: IconProps) => (<Svg {...p}><path d="M4 7h10M18 7h2M4 17h2M10 17h10" {...s} strokeLinecap="round" /><circle cx="16" cy="7" r="2" {...s} /><circle cx="8" cy="17" r="2" {...s} /></Svg>);
export const HomeIcon = (p: IconProps) => (<Svg {...p}><path d="M3 11l9-7 9 7M5 9.5V20h5v-6h4v6h5V9.5" {...s} /></Svg>);
export const GridIcon = (p: IconProps) => (<Svg {...p}><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" {...s} /></Svg>);
export const WatchIcon = (p: IconProps) => (<Svg {...p}><circle cx="12" cy="12" r="6" {...s} /><path d="M12 9v3l2 1.5M9 2.5h6l.8 3.5M9 21.5h6l.8-3.5M8.2 6L9 2.5M8.2 18L9 21.5" {...s} /></Svg>);
export const PackageIcon = (p: IconProps) => (<Svg {...p}><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9" {...s} /></Svg>);
export const HelpIcon = (p: IconProps) => (<Svg {...p}><circle cx="12" cy="12" r="9" {...s} /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.2v.1" {...s} strokeLinecap="round" /></Svg>);
export const InfoIcon = (p: IconProps) => (<Svg {...p}><circle cx="12" cy="12" r="9" {...s} /><path d="M12 11v6M12 7.5v.1" {...s} strokeLinecap="round" /></Svg>);
export const MailIcon = (p: IconProps) => (<Svg {...p}><path d="M3 6h18v12H3zM3 7l9 6 9-6" {...s} /></Svg>);
export const MenuIcon = (p: IconProps) => (<Svg {...p}><path d="M4 7h16M4 12h16M4 17h16" {...s} strokeLinecap="round" /></Svg>);
export const CloseIcon = (p: IconProps) => (<Svg {...p}><path d="M6 6l12 12M18 6L6 18" {...s} strokeLinecap="round" /></Svg>);
export const WhatsAppIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M9 8c-.5 1.2 0 3 1.6 4.6S14.2 15 15.5 14.6l.4-1.4-1.9-.9-.8.8c-.8-.3-1.7-1.1-2.1-2l.7-.8-.9-1.9z" fill="currentColor" />
  </Svg>
);
