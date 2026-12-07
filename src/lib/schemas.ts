import { z } from "zod";

/** Colours used to draw a watch in the catalogue. */
export const watchLookSchema = z.object({
  accent: z.string(),
  dial: z.string(),
  ink: z.string(),
  /** Resting rotation in degrees. */
  rotate: z.number(),
});

export const productSchema = z.object({
  id: z.string().min(1),
  no: z.string().min(1),
  name: z.string().min(1),
  kind: z.string().min(1),
  gender: z.enum(["men", "women", "unisex"]),
  /** Price in PKR. `null` means "ask on WhatsApp". */
  price: z.number().int().positive().nullable(),
  /** Old price in PKR, shown struck through when present. */
  wasPrice: z.number().int().positive().nullable(),
  tag: z.string().optional(),
  look: watchLookSchema,
});

export type Product = z.infer<typeof productSchema>;
export type WatchLook = z.infer<typeof watchLookSchema>;

export const productListSchema = z.array(productSchema);

export const catalogueFilterSchema = z.enum(["all", "men", "women", "under-3000"]);
export type CatalogueFilter = z.infer<typeof catalogueFilterSchema>;
