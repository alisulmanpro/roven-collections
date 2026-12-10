const items = [
  "CASH ON DELIVERY ALL ACROSS PAKISTAN",
  "WE CONFIRM EVERY ORDER BY CALL OR MESSAGE",
  "PAY WHEN YOUR WATCH ARRIVES",
];

export function AnnouncementBar() {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden whitespace-nowrap bg-ink py-2.5 text-[11px] font-semibold tracking-[.24em] text-skin">
      <div className="mq" aria-label={items.join(". ")}>
        {[0, 1].map((k) => (
          <div key={k} className="flex" aria-hidden={k === 1}>
            {row.map((t, i) => (
              <span key={i} className="flex items-center">
                <span className="px-8">{t}</span>
                <span className="text-gold">&#9670;</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
