import { z } from "zod";
import { orderSchema } from "@/lib/schemas";
import { db } from "@/lib/db";
import { err } from "@/server/api/errors";
import { json, route } from "@/server/api/handler";
import { normalisePhone, parseOrderNo } from "@/server/orders";

const query = z.strictObject({
  orderNo: z.string().trim().max(20),
  phone: orderSchema.shape.phone,
});

/**
 * GET /api/v1/orders/track?orderNo=RC-1001&phone=03XX...
 * A customer checks their own order. Both values must match. Address and map
 * link are never returned.
 */
export const GET = route(
  {
    query,
    rateLimit: [
      { name: "track-ip", limit: 20, windowSec: 15 * 60 },
      { name: "track-phone", limit: 10, windowSec: 15 * 60, by: (c) => normalisePhone(c.query.phone) },
    ],
  },
  async ({ query }) => {
    const notFound = err.notFound("We could not find an order with these details.");
    const id = parseOrderNo(query.orderNo);
    if (!id) throw notFound;
    const order = await db().order.findFirst({
      where: { id, shipPhone: normalisePhone(query.phone), isTest: false },
      select: {
        createdAt: true,
        status: true,
        subtotal: true,
        deliveryCharge: true,
        total: true,
        courier: true,
        trackingNo: true,
        items: { select: { productName: true, colour: true, qty: true } },
        history: { orderBy: { createdAt: "asc" }, select: { toStatus: true, createdAt: true } },
      },
    });
    if (!order) throw notFound;
    return json({
      orderNo: `RC-${id + 1000}`,
      status: order.status,
      placedAt: order.createdAt,
      subtotal: order.subtotal,
      deliveryCharge: order.deliveryCharge,
      total: order.total,
      courier: order.courier,
      trackingNo: order.trackingNo,
      items: order.items.map((i) => ({ name: i.productName, colour: i.colour, qty: i.qty })),
      timeline: order.history.map((h) => ({ status: h.toStatus, at: h.createdAt })),
    });
  },
);
