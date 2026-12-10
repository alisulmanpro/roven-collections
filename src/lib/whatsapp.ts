import { siteConfig } from "./config";

/** Builds a wa.me link. The number is never printed on the page. */
export function waLink(message?: string): string {
  const base = `https://wa.me/${siteConfig.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const generalChatLink = waLink("Hi Roven Collection, I have a question.");

export function productQuestionLink(productName: string): string {
  return waLink(`Hi Roven Collection, I have a question about the ${productName}.`);
}
