type IconProps = { size?: number; className?: string };

export function ArrowUpRight({ size = 20, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d="M5 19L19 5M9 5h10v10" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function Star({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" className={className}>
      <path d="M10 0L11.6 8.4L20 10L11.6 11.6L10 20L8.4 11.6L0 10L8.4 8.4Z" fill="currentColor" />
    </svg>
  );
}
