import type { OrderStatus } from "@/generated/prisma/client";

/** What the forward button says for an order that is currently in `from`. */
export const ADVANCE_LABEL: Partial<Record<OrderStatus, string>> = {
  new: "Confirm order",
  confirmed: "Mark as shipped",
  shipped: "Mark as delivered",
};

/** Text for the status history line. */
export const HISTORY_TEXT: Record<OrderStatus, string> = {
  new: "Order placed on the website",
  confirmed: "Called the customer and confirmed the order",
  shipped: "Handed to the courier",
  delivered: "Delivered and cash collected",
  cancelled: "Order cancelled",
  returned: "Order returned",
};

export const orderPath = (no: string) => `/admin/orders/${no}`;
