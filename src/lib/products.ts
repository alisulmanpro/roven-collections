import { productListSchema, type Category, type Product, type WatchLook } from "./schemas";

/**
 * Catalogue helpers that are safe for the browser.
 *
 * Products are read from the database in `src/server/catalog.ts`. The list
 * below is the starter catalogue: it seeds the database and is the fallback
 * when no database is configured. Names and prices of pieces 02 to 08 are
 * placeholders until the real stock list is ready.
 */
const SILVER = "#b6b6b6";
const STEEL = "#9f9f9f";

/** Starter catalogue. Used to seed the database and as a fallback when there is none. */
export const staticProducts: Product[] = productListSchema.parse([
  { id: "roven-gmt", no: "01", name: "ROVEN GMT", kind: "Black dial, silver case", gender: "men", price: 3599, tag: "BESTSELLER", look: { accent: SILVER, dial: "#141414", ink: "#f1f1f1" } },
  { id: "style-02", no: "02", name: "STYLE 02", kind: "Men, steel and black", gender: "men", price: null, tag: "NEW", look: { accent: STEEL, dial: "#1b1b1b", ink: "#f1f1f1" } },
  { id: "style-03", no: "03", name: "STYLE 03", kind: "Women, light dial", gender: "women", price: null, tag: "NEW", look: { accent: "#999999", dial: "#f1f1f1", ink: "#1a1a1a" } },
  { id: "style-04", no: "04", name: "STYLE 04", kind: "Men, dark grey dial", gender: "men", price: 2399, tag: "FROM", look: { accent: SILVER, dial: "#282828", ink: "#f1f1f1" } },
  { id: "style-05", no: "05", name: "STYLE 05", kind: "Men, all steel", gender: "men", price: null, look: { accent: STEEL, dial: "#141414", ink: "#f1f1f1" } },
  { id: "style-06", no: "06", name: "STYLE 06", kind: "Women, silver and white", gender: "women", price: null, look: { accent: SILVER, dial: "#f1f1f1", ink: "#1a1a1a" } },
  { id: "style-07", no: "07", name: "STYLE 07", kind: "Men, charcoal dial", gender: "men", price: null, look: { accent: SILVER, dial: "#1b1b1b", ink: "#f1f1f1" } },
  { id: "style-08", no: "08", name: "STYLE 08", kind: "Unisex, minimal", gender: "unisex", price: null, tag: "LAST PIECES", look: { accent: "#2a2a2a", dial: "#e4e4e4", ink: "#1a1a1a" } },
]);

/** Colourways offered on the product page. Placeholder until real variants exist. */
export const colourways: { name: string; dot: string; stage: string; look: WatchLook }[] = [
  { name: "Black & Light", dot: "#141414", stage: "#ebebeb", look: { accent: "#b6b6b6", dial: "#141414", ink: "#f1f1f1" } },
  { name: "White & Grey", dot: "#f1f1f1", stage: "#d1d1d1", look: { accent: "#4e4e4e", dial: "#f1f1f1", ink: "#151515" } },
  { name: "Silver & Black", dot: "#d8d8d8", stage: "#e6e6e6", look: { accent: "#151515", dial: "#e9e9e9", ink: "#151515" } },
  { name: "Night Silver", dot: "#b6b6b6", stage: "#cacaca", look: { accent: "#f1f1f1", dial: "#141414", ink: "#b6b6b6" } },
];

export const categories: { id: Category; name: string; note: string }[] = [
  { id: "men", name: "Men's watches", note: "Bold and clean" },
  { id: "women", name: "Women's watches", note: "Slim and bright" },
  { id: "unisex", name: "Unisex", note: "One look, any wrist" },
  { id: "under-3000", name: "Under Rs 3,000", note: "Easy on the pocket" },
];

export function categoryTitle(id: Category | undefined): string {
  return categories.find((c) => c.id === id)?.name ?? "All watches";
}

export function filterProducts(list: Product[], opts: { category?: Category; q?: string }): Product[] {
  let out = list;
  switch (opts.category) {
    case "men":
    case "women":
    case "unisex":
      out = out.filter((p) => p.gender === opts.category);
      break;
    case "under-3000":
      out = out.filter((p) => p.price !== null && p.price < 3000);
      break;
  }
  const q = opts.q?.trim().toLowerCase();
  if (q) out = out.filter((p) => `${p.name} ${p.kind} ${p.no}`.toLowerCase().includes(q));
  return out;
}

export function formatPrice(price: number | null): string {
  return price === null ? "Price on request" : `Rs ${price.toLocaleString("en-PK")}`;
}
