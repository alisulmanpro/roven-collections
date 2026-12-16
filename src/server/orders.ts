import "server-only";
import { db } from "@/lib/db";
import { ApiError, err } from "./api/errors";
import type { ApiOrderInput } from "@/lib/schemas";

/** 03XX..., 923XX... and +923XX... all become 923XXXXXXXXX. */
export function normalisePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("92") ? digits : `92${digits.replace(/^0/, "")}`;
}

/** RC-1001 style number for an order id. */
export const orderNo = (id: number) => `RC-${id + 1000}`;

/** Reads RC-1001 back to an id, or null if it is not that shape. */
export function parseOrderNo(text: string): number | null {
  const m = /^RC-(\d{4,9})$/i.exec(text.trim());
  const id = m ? Number(m[1]) - 1000 : NaN;
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * Saves a cash-on-delivery order: customer (found by phone), order, items and
 * the first history row, in one transaction. Price comes from the database,
 * never from the browser.
 */
export async function createOrder(input: ApiOrderInput): Promise<{ orderNo: string; status: "new" }> {
  const prisma = db();
  const product = await prisma.product.findFirst({
    where: { slug: input.productId, active: true },
    include: { colours: true },
  });
  if (!product) throw err.notFound("This product is no longer available.");

  if (product.colours.length > 0) {
    const colour = product.colours.find((c) => c.name === input.colour);
    if (!colour) throw new ApiError(400, "unknown_colour", "This colour is not available.");
    if (colour.stock < input.quantity) {
      throw err.conflict("Sorry, this colour does not have enough stock.", "out_of_stock");
    }
  }

  const phone = normalisePhone(input.phone);
  const subtotal = (product.price ?? 0) * input.quantity;
  const hasPoint = input.lat !== undefined && input.lng !== undefined;

  const created = await prisma.$transaction(async (tx) => {
    const customer = await tx.customer.upsert({
      where: { phone },
      update: { name: input.name },
      create: { name: input.name, phone },
    });
    return tx.order.create({
      data: {
        customerId: customer.id,
        shipName: input.name,
        shipPhone: phone,
        shipCity: input.city,
        shipAddress: input.address,
        shipLat: hasPoint ? input.lat : null,
        shipLng: hasPoint ? input.lng : null,
        // The link is built here from the numbers, never taken from the browser.
        mapsLink: hasPoint ? `https://www.google.com/maps?q=${input.lat},${input.lng}` : null,
        subtotal,
        total: product.price === null ? null : subtotal,
        adminNote: product.price === null ? "Price on request: confirm the price on the call." : null,
        items: {
          create: {
            productId: product.id,
            productName: product.name,
            colour: input.colour,
            qty: input.quantity,
            unitPrice: product.price,
            unitCost: product.costPrice,
          },
        },
        history: { create: { toStatus: "new", note: "Order placed on the website" } },
      },
      select: { id: true },
    });
  });
  return { orderNo: orderNo(created.id), status: "new" };
}
