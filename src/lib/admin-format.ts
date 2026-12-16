const PK = 5 * 36e5; // Pakistan time is UTC+5

/** "16 Dec, 11:20" in Pakistan time. */
export function fmtPk(d: Date | string | number): string {
  return new Date(+new Date(d) + PK)
    .toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" })
    .replace(" at ", ", ");
}

/** "Nov 2026" in Pakistan time. */
export function fmtMonth(d: Date | string | number): string {
  return new Date(+new Date(d) + PK).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
}

/** 923001234567 -> "0300 1234567". Masked or odd numbers are returned as they are. */
export function fmtPhone(p: string): string {
  return /^92\d{10}$/.test(p) ? `0${p.slice(2, 5)} ${p.slice(5)}` : p;
}

/** Link target for the call button. Masked numbers give no link. */
export const telHref = (p: string) => (/^92\d{10}$/.test(p) ? `tel:+${p}` : undefined);
