"use server";

import { orderSchema } from "@/lib/schemas";
import { getProduct } from "@/lib/products";

export type OrderState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<string, string>>;
};

/**
 * Receives a cash-on-delivery order.
 *
 * TODO (backend step): save the order (Cloudflare D1) and notify the shop.
 * For now the order is validated and logged only, so it is NOT stored yet.
 */
export async function placeOrder(_prev: OrderState, formData: FormData): Promise<OrderState> {
  const parsed = orderSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      errors[key] ??= issue.message;
    }
    return { status: "error", message: "Please check the highlighted fields.", errors };
  }
  const order = parsed.data;
  // Honeypot filled: pretend success so bots learn nothing.
  if (order.website) return { status: "success" };

  const product = await getProduct(order.productId);
  if (!product) return { status: "error", message: "This product is no longer available." };

  console.log("[order]", { product: product.name, colour: order.colour, quantity: order.quantity, city: order.city });
  return { status: "success" };
}
