/** Limits Google usually shows in full. Longer text is allowed but gets cut in search results. */
export const SEO_TITLE_MAX = 60;
export const SEO_DESCRIPTION_MAX = 160;

/** Page-level SEO text kept in settings. Public: these only end up in the page's own meta tags. */
export const SEO_PAGE_KEYS = {
  homeTitle: "seo_home_title",
  homeDescription: "seo_home_description",
  productsTitle: "seo_products_title",
  productsDescription: "seo_products_description",
  googleVerification: "google_site_verification",
} as const;

export type SeoCheck = "missing" | "too-long" | "ok";
export const seoCheck = (text: string | null | undefined, max: number): SeoCheck =>
  !text?.trim() ? "missing" : text.trim().length > max ? "too-long" : "ok";
