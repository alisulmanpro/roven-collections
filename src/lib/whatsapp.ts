import { siteConfig } from "./config";
import { formatPrice } from "./products";
import type { Product } from "./schemas";

/** Builds a wa.me link, optionally with a ready-typed message. */
export function waLink(message?: string): string {
  const base = `https://wa.me/${siteConfig.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function productOrderLink(product: Product): string {
  const price = product.price === null ? "" : ` (${formatPrice(product.price)})`;
  return waLink(`Hi Roven Collection, I want to order No. ${product.no} ${product.name}${price}.`);
}

export const generalOrderLink = waLink("Hi Roven Collection, I want to place an order.");
