import { z } from "zod";

/** Colours used to draw a watch. */
export const watchLookSchema = z.object({
  accent: z.string(),
  dial: z.string(),
  ink: z.string(),
});

export const productSchema = z.object({
  id: z.string().min(1),
  no: z.string().min(1),
  name: z.string().min(1),
  kind: z.string().min(1),
  gender: z.enum(["men", "women", "unisex"]),
  /** Price in PKR. `null` means the price is not decided yet. */
  price: z.number().int().positive().nullable(),
  tag: z.string().optional(),
  /** Optional real photo (path under /public or an allowed remote URL). */
  image: z.string().optional(),
  look: watchLookSchema,
});

export type Product = z.infer<typeof productSchema>;
export type WatchLook = z.infer<typeof watchLookSchema>;
export const productListSchema = z.array(productSchema);

export const categorySchema = z.enum(["men", "women", "unisex", "under-3000"]);
export type Category = z.infer<typeof categorySchema>;

/** Order form. Phone accepts 03XX XXXXXXX, 923XXXXXXXXX or +923XXXXXXXXX. */
export const orderSchema = z.object({
  productId: z.string().min(1),
  colour: z.string().min(1).max(40),
  quantity: z.coerce.number().int().min(1, "Choose at least 1").max(10, "Maximum 10 per order"),
  name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(?:\+92|92|0)3\d{9}$/, "Enter a valid mobile number, e.g. 03XX XXXXXXX")),
  city: z.string().trim().min(2, "Enter your city").max(60),
  address: z.string().trim().min(8, "Enter your full address").max(250),
  /** Honeypot. Real people leave this empty. */
  website: z.string().max(0).optional(),
});
export type OrderInput = z.infer<typeof orderSchema>;

/** Body of POST /api/v1/orders. Same fields as the form, plus an optional GPS point. */
export const apiOrderSchema = orderSchema
  .extend({
    website: z.string().max(200).optional(),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
  })
  .strict()
  .refine((v) => (v.lat === undefined) === (v.lng === undefined), {
    path: ["lat"],
    message: "Send both lat and lng, or neither",
  });
export type ApiOrderInput = z.infer<typeof apiOrderSchema>;
