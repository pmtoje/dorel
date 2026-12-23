import Link from "next/link";
import { db } from "@/lib/db";
import { naira } from "@/lib/format";
import { requireAdmin } from "@/lib/auth";
import type { Order } from "@/lib/orders";
import StatusPill from "../StatusPill";

export default async function Dashboard() {
  await requireAdmin();
  const sql = await db();
  const [stats] = await sql<{ to_ship: number; month_revenue: number; month_orders: number; all_revenue: number }[]>`
    SELECT
      count(*) FILTER (WHERE status IN ('paid', 'processing'))::int AS to_ship,
      coalesce(sum(total) FILTER (WHERE paid_at >= date_trunc('month', now()) AND status <> 'cancelled'), 0)::int AS month_revenue,
      count(*) FILTER (WHERE paid_at >= date_trunc('month', now()) AND status <> 'cancelled')::int AS month_orders,
      coalesce(sum(total) FILTER (WHERE paid_at IS NOT NULL AND status <> 'cancelled'), 0)::int AS all_revenue
    FROM orders`;
  const [prod] = await sql<{ total: number; sold_out: number }[]>`
    SELECT count(*)::int AS total, count(*) FILTER (WHERE NOT in_stock)::int AS sold_out FROM products`;
  const recent = await sql<Order[]>`SELECT * FROM orders WHERE status <> 'pending_payment' ORDER BY created_at DESC LIMIT 8`;

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        <Link href="/admin/orders?status=paid" className="stat highlight">
          <span>Orders to fulfil</span>
          <strong>{stats.to_ship}</strong>
        </Link>
        <div className="stat">
          <span>Sales this month</span>
          <strong>{naira(stats.month_revenue)}</strong>
          <em>{stats.month_orders} {stats.month_orders === 1 ? "order" : "orders"}</em>
        </div>
        <div className="stat">
          <span>All-time sales</span>
          <strong>{naira(stats.all_revenue)}</strong>
        </div>
        <Link href="/admin/products" className="stat">
          <span>Products</span>
          <strong>{prod.total}</strong>
          <em>{prod.sold_out} sold out</em>
        </Link>
      </div>
      <div className="section-head">
        <h2>Recent orders</h2>
        <Link href="/admin/orders">All orders →</Link>
      </div>
      {recent.length ? (
        <table className="atable">
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`}>{o.reference}</Link></td>
                <td>{o.customer_name}</td>
                <td>{o.created_at.toLocaleDateString("en-NG", { day: "numeric", month: "short" })}</td>
                <td>{naira(o.total)}</td>
                <td><StatusPill status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="muted">No paid orders yet. They will appear here as soon as a customer pays.</p>
      )}
    </>
  );
}
