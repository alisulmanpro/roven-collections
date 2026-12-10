import { z } from "zod";

/**
 * Public site settings.
 * - NEXT_PUBLIC_WHATSAPP_NUMBER: digits only, with country code, no "+". Never shown on screen, only used in the WhatsApp link.
 * - NEXT_PUBLIC_SITE_URL: the live domain, used for canonical links, sitemap and structured data.
 */
const envSchema = z.object({
  NEXT_PUBLIC_WHATSAPP_NUMBER: z
    .string()
    .regex(/^\d{10,15}$/, "Use digits only, with country code, e.g. 923279326994")
    .default("923279326994"),
  NEXT_PUBLIC_SITE_URL: z.url().default("https://rovencollection.com"),
});

const env = envSchema.parse({
  NEXT_PUBLIC_WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || undefined,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
});

export const siteConfig = {
  name: "Roven Collection",
  shortName: "Roven",
  region: "Punjab, Pakistan",
  url: env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, ""),
  whatsappNumber: env.NEXT_PUBLIC_WHATSAPP_NUMBER,
  description:
    "Roven Collection is a small, handpicked collection of watches for men and women. Order online and pay cash on delivery anywhere in Pakistan.",
} as const;
