import { productListSchema, type Category, type Product, type WatchLook } from "./schemas";

/**
 * Catalogue data.
 *
 * TODO: names and prices of pieces 02 to 08 are placeholders until the real
 * stock list is ready. Later `getProducts()` calls the backend instead, and
 * `productListSchema` validates the response.
 */
const GOLD = "#d9b36c";
const STEEL = "#9aa0a8";

const data: Product[] = productListSchema.parse([
  { id: "roven-gmt", no: "01", name: "ROVEN GMT", kind: "Two-tone, black dial", gender: "men", price: 3599, tag: "BESTSELLER", look: { accent: GOLD, dial: "#141414", ink: "#f4f1ea" } },
  { id: "style-02", no: "02", name: "STYLE 02", kind: "Men, steel and navy", gender: "men", price: null, tag: "NEW", look: { accent: STEEL, dial: "#0f1d33", ink: "#f4f1ea" } },
  { id: "style-03", no: "03", name: "STYLE 03", kind: "Women, rose tone", gender: "women", price: null, tag: "NEW", look: { accent: "#c48a74", dial: "#f4f1ea", ink: "#1a1a1a" } },
  { id: "style-04", no: "04", name: "STYLE 04", kind: "Men, forest green", gender: "men", price: 2399, tag: "FROM", look: { accent: GOLD, dial: "#123326", ink: "#f4f1ea" } },
  { id: "style-05", no: "05", name: "STYLE 05", kind: "Men, all steel", gender: "men", price: null, look: { accent: STEEL, dial: "#141414", ink: "#f4f1ea" } },
  { id: "style-06", no: "06", name: "STYLE 06", kind: "Women, gold and ivory", gender: "women", price: null, look: { accent: GOLD, dial: "#f4f1ea", ink: "#1a1a1a" } },
  { id: "style-07", no: "07", name: "STYLE 07", kind: "Men, deep blue", gender: "men", price: null, look: { accent: GOLD, dial: "#0f1d33", ink: "#f4f1ea" } },
  { id: "style-08", no: "08", name: "STYLE 08", kind: "Unisex, minimal", gender: "unisex", price: null, tag: "LAST PIECES", look: { accent: "#2a2a2a", dial: "#e9e4d8", ink: "#1a1a1a" } },
]);

/** Colourways offered on the product page. Placeholder until real variants exist. */
export const colourways: { name: string; dot: string; stage: string; look: WatchLook }[] = [
  { name: "Black & Gold", dot: "#141414", stage: "#f4ead8", look: { accent: "#d9b36c", dial: "#141414", ink: "#f4f1ea" } },
  { name: "Cream & Bronze", dot: "#f4f1ea", stage: "#e8cbb0", look: { accent: "#6b4a14", dial: "#f4f1ea", ink: "#1a1410" } },
  { name: "Silver & Black", dot: "#d8d8d8", stage: "#ece6d8", look: { accent: "#1a1410", dial: "#e9e9e9", ink: "#1a1410" } },
  { name: "Night Gold", dot: "#d9b36c", stage: "#d9c9a6", look: { accent: "#f4f1ea", dial: "#141414", ink: "#d9b36c" } },
];

export const categories: { id: Category; name: string; note: string }[] = [
  { id: "men", name: "Men's watches", note: "Bold and clean" },
  { id: "women", name: "Women's watches", note: "Slim and bright" },
  { id: "unisex", name: "Unisex", note: "One look, any wrist" },
  { id: "under-3000", name: "Under Rs 3,000", note: "Easy on the pocket" },
];

export function categoryTitle(id: Category | undefined): string {
  return categories.find((c) => c.id === id)?.name ?? "All products";
}

/** Async on purpose: the same shape a backend call will have later. */
export async function getProducts(): Promise<Product[]> {
  return data;
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return data.find((p) => p.id === id);
}

export function allProductIds(): string[] {
  return data.map((p) => p.id);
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
