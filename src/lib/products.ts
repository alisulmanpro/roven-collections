import { productListSchema, type CatalogueFilter, type Product } from "./schemas";

/**
 * Catalogue data.
 *
 * TODO: names and prices of pieces 02 to 08 are placeholders until the real
 * stock list is ready. Later this file is replaced by a backend call, and the
 * same `productListSchema` validates the response.
 */
const GOLD = "#b8913f";
const STEEL = "#9aa0a8";

export const products: Product[] = productListSchema.parse([
  { id: "roven-gmt", no: "01", name: "ROVEN GMT", kind: "Two-tone, black dial", gender: "men", price: 3599, wasPrice: 4499, tag: "BESTSELLER", look: { accent: GOLD, dial: "#0c0c0c", ink: "#f4f1ea", rotate: -8 } },
  { id: "style-02", no: "02", name: "STYLE 02", kind: "Men, steel and navy", gender: "men", price: null, wasPrice: null, tag: "12.12", look: { accent: STEEL, dial: "#0f1d33", ink: "#f4f1ea", rotate: 6 } },
  { id: "style-03", no: "03", name: "STYLE 03", kind: "Women, rose tone", gender: "women", price: null, wasPrice: null, tag: "NEW", look: { accent: "#c48a74", dial: "#f4f1ea", ink: "#1a1a1a", rotate: -4 } },
  { id: "style-04", no: "04", name: "STYLE 04", kind: "Men, forest green", gender: "men", price: 2399, wasPrice: null, look: { accent: GOLD, dial: "#123326", ink: "#f4f1ea", rotate: 10 } },
  { id: "style-05", no: "05", name: "STYLE 05", kind: "Men, all steel", gender: "men", price: null, wasPrice: null, look: { accent: STEEL, dial: "#0c0c0c", ink: "#f4f1ea", rotate: -10 } },
  { id: "style-06", no: "06", name: "STYLE 06", kind: "Women, gold and ivory", gender: "women", price: null, wasPrice: null, tag: "12.12", look: { accent: GOLD, dial: "#f4f1ea", ink: "#1a1a1a", rotate: 4 } },
  { id: "style-07", no: "07", name: "STYLE 07", kind: "Men, deep blue", gender: "men", price: null, wasPrice: null, look: { accent: GOLD, dial: "#0f1d33", ink: "#f4f1ea", rotate: -6 } },
  { id: "style-08", no: "08", name: "STYLE 08", kind: "Unisex, minimal", gender: "unisex", price: null, wasPrice: null, tag: "LAST PIECES", look: { accent: "#2a2a2a", dial: "#e9e4d8", ink: "#1a1a1a", rotate: 8 } },
]);

export const featuredProduct = products[0];

export function filterProducts(list: Product[], filter: CatalogueFilter): Product[] {
  switch (filter) {
    case "men":
      return list.filter((p) => p.gender === "men" || p.gender === "unisex");
    case "women":
      return list.filter((p) => p.gender === "women" || p.gender === "unisex");
    case "under-3000":
      return list.filter((p) => p.price !== null && p.price < 3000);
    default:
      return list;
  }
}

export function formatPrice(price: number | null): string {
  return price === null ? "Ask price" : `Rs ${price.toLocaleString("en-PK")}`;
}
