"use server";

import { orderSchema } from "@/lib/schemas";
import { getProduct } from "@/lib/products";
import { db, hasDatabase } from "@/lib/db";

export type OrderState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** Order number shown to the customer, e.g. RC-1001. */
  orderNo?: string;
  errors?: Partial<Record<string, string>>;
};

/** 03XX..., 923XX... and +923XX... all become 923XXXXXXXXX. */
function normalisePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("92")) return digits;
  return `92${digits.replace(/^0/, "")}`;
}

/**
 * Receives a cash-on-delivery order and saves it: customer (found by phone),
 * order, order items and the first history entry, in one transaction.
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

  if (!hasDatabase) {
    // Local development without a database: validate only.
    if (process.env.NODE_ENV === "production") {
      console.error("[order] no database configured");
      return { status: "error", message: "We could not save your order. Please try again in a moment." };
    }
    console.log("[order:dev]", { product: product.name, colour: order.colour, quantity: order.quantity });
    return { status: "success", orderNo: "RC-DEV" };
  }

  try {
    const prisma = db();
    const row = await prisma.product.findUnique({ where: { slug: product.id } });
    if (!row || !row.active) return { status: "error", message: "This product is no longer available." };

    const phone = normalisePhone(order.phone);
    const subtotal = (row.price ?? 0) * order.quantity;

    const created = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { phone },
        update: { name: order.name },
        create: { name: order.name, phone },
      });
      const o = await tx.order.create({
        data: {
          customerId: customer.id,
          shipName: order.name,
          shipPhone: phone,
          shipCity: order.city,
          shipAddress: order.address,
          subtotal,
          total: row.price === null ? null : subtotal,
          adminNote: row.price === null ? "Price on request: confirm the price on the call." : null,
          items: {
            create: {
              productId: row.id,
              productName: row.name,
              colour: order.colour,
              qty: order.quantity,
              unitPrice: row.price,
              unitCost: row.costPrice,
            },
          },
          history: { create: { toStatus: "new", note: "Order placed on the website" } },
        },
        select: { id: true },
      });
      return o;
    });

    return { status: "success", orderNo: `RC-${created.id + 1000}` };
  } catch (err) {
    console.error("[order] save failed", err);
    return { status: "error", message: "We could not save your order. Please try again in a moment." };
  }
}
