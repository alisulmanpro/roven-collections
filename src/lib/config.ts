import { z } from "zod";

/**
 * Public site settings. The WhatsApp number can be overridden with
 * NEXT_PUBLIC_WHATSAPP_NUMBER (digits only, with country code, no "+").
 */
const envSchema = z.object({
  NEXT_PUBLIC_WHATSAPP_NUMBER: z
    .string()
    .regex(/^\d{10,15}$/, "Use digits only, with country code, e.g. 923279326994")
    .default("923279326994"),
});

const env = envSchema.parse({
  NEXT_PUBLIC_WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || undefined,
});

export const siteConfig = {
  name: "Roven Collection",
  region: "Punjab, Pakistan",
  whatsappNumber: env.NEXT_PUBLIC_WHATSAPP_NUMBER,
  /** Pretty version of the number, shown in the UI. */
  whatsappDisplay: "+92 327 9326994",
  saleLabel: "THE 12.12 EDIT — SAT, 12 DECEMBER",
} as const;
