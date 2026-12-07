import { Star } from "./icons";

const items = ["12.12 EDIT", "FLAT 20% OFF", "CASH ON DELIVERY", "LIMITED PIECES"];

function Group() {
  return (
    <div className="inline-flex items-center gap-9 pr-9">
      {[0, 1].flatMap((round) =>
        items.map((text) => (
          <span key={`${round}-${text}`} className="inline-flex items-center gap-9">
            <span>{text}</span>
            <Star />
          </span>
        )),
      )}
    </div>
  );
}

/** Gold marquee strip. Two identical groups, so a -50% shift loops without a jump. */
export function Ribbon() {
  return (
    <div aria-hidden="true" className="mqw overflow-hidden bg-gold py-[18px] font-display text-[34px] font-bold tracking-[.12em] whitespace-nowrap text-ink">
      <div className="mq">
        <Group />
        <Group />
      </div>
    </div>
  );
}
