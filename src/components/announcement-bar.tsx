import { getPublicSettings } from "@/server/catalog";

export const DEFAULT_ANNOUNCEMENT = "Cash on delivery all across Pakistan";

/** Top bar. The text comes from Settings in the admin panel. */
export async function AnnouncementBar() {
  const text = (await getPublicSettings()).announcement?.trim() || DEFAULT_ANNOUNCEMENT;
  return (
    <div className="bg-ink px-4 py-2.5 text-center text-xs font-medium tracking-[.14em] text-pearl">
      {text}
    </div>
  );
}
