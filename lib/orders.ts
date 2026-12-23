import "server-only";
import { db } from "./db";
import { paystack } from "./paystack";

export const ORDER_STATUSES = [
  { id: "pending_payment", label: "Awaiting payment" },
  { id: "paid", label: "Paid — new" },
  { id: "processing", label: "Processing" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["id"];

export type OrderItem = { slug: string; name: string; size?: string; qty: number; price: number; total: number };

export type Order = {
  id: number;
  reference: string;
  status: OrderStatus;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  delivery_zone: string;
  subtotal: number;
  shipping: number;
  total: number;
  items: OrderItem[];
  payment_channel: string | null;
  paid_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

export const statusLabel = (s: string) => ORDER_STATUSES.find((x) => x.id === s)?.label ?? s;

/**
 * Confirms a payment with Paystack and, if it is successful and the amount matches,
 * moves the order from "awaiting payment" to "paid". Safe to call more than once.
 */
export async function confirmPayment(reference: string) {
  const res = await paystack<{ status: string; amount: number; currency: string; channel: string; paid_at: string }>(
    `/transaction/verify/${encodeURIComponent(reference)}`
  );
  const tx = res.data;
  const sql = await db();
  const [order] = await sql<Order[]>`SELECT * FROM orders WHERE reference = ${reference}`;
  if (tx.status === "success" && order && tx.currency === "NGN" && tx.amount === order.total * 100) {
    await sql`
      UPDATE orders SET status = 'paid', payment_channel = ${tx.channel}, paid_at = ${tx.paid_at ? new Date(tx.paid_at) : new Date()}, updated_at = now()
      WHERE reference = ${reference} AND status = 'pending_payment'`;
    return { status: "success" as const, amount: order.total };
  }
  if (tx.status === "success" && order) {
    console.error("[payment amount mismatch]", reference, tx.amount, order.total);
    return { status: "amount_mismatch" as const, amount: tx.amount / 100 };
  }
  return { status: tx.status, amount: tx.amount / 100 };
}
