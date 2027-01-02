import { after } from "next/server";
import { apiOrderSchema } from "@/lib/schemas";
import { json, route } from "@/server/api/handler";
import { withIdempotency } from "@/server/api/idempotency";
import { notifyNewOrder } from "@/server/notify/whatsapp";
import { createOrder, normalisePhone, parseOrderNo } from "@/server/orders";

/**
 * POST /api/v1/orders: place a cash on delivery order.
 * Needs an Idempotency-Key header. Answers 201 with the order number.
 */
export const POST = route(
  {
    body: apiOrderSchema,
    rateLimit: [
      { name: "order-ip", limit: 10, windowSec: 3600 },
      { name: "order-phone", limit: 5, windowSec: 3600, by: (c) => normalisePhone(c.body.phone) },
    ],
  },
  async ({ req, body }) => {
    // Honeypot: real people leave this empty. Bots get a fake success and nothing is saved.
    if (body.website) return json({ orderNo: "RC-1000", status: "new" }, 201);
    return withIdempotency(req, "orders", async () => {
      const created = await createOrder(body);
      // WhatsApp alert to the shop after the customer has their answer. Runs once per order
      // (a repeated request gets the saved answer and does not come here).
      const id = parseOrderNo(created.orderNo);
      if (id) after(() => notifyNewOrder(id));
      return { status: 201, body: created };
    });
  },
);
