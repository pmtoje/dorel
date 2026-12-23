import Link from "next/link";
import { db } from "@/lib/db";
import { naira } from "@/lib/format";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STATUSES, type Order } from "@/lib/orders";
import StatusPill from "../../StatusPill";

type Search = { status?: string; q?: string };

export default async function Orders({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const { status, q } = await searchParams;
  const sql = await db();
  const valid = ORDER_STATUSES.some((s) => s.id === status) ? status : undefined;
  const term = q?.trim() ? `%${q.trim()}%` : null;
  const orders = await sql<Order[]>`
    SELECT * FROM orders
    WHERE (${valid ?? null}::text IS NULL AND status <> 'pending_payment' OR status = ${valid ?? null})
      AND (${term}::text IS NULL OR reference ILIKE ${term} OR customer_name ILIKE ${term} OR phone ILIKE ${term} OR email ILIKE ${term})
    ORDER BY created_at DESC
    LIMIT 200`;
  const counts = await sql<{ status: string; n: number }[]>`SELECT status, count(*)::int AS n FROM orders GROUP BY status`;
  const n = (s: string) => counts.find((c) => c.status === s)?.n ?? 0;

  return (
    <>
      <h1>Orders</h1>
      <div className="toolbar">
        <div className="chips">
          <Link href="/admin/orders" className={`chip ${!valid ? "on" : ""}`}>All paid</Link>
          {ORDER_STATUSES.map((s) => (
            <Link key={s.id} href={`/admin/orders?status=${s.id}`} className={`chip ${valid === s.id ? "on" : ""}`}>
              {s.label} ({n(s.id)})
            </Link>
          ))}
        </div>
        <form className="search">
          {valid && <input type="hidden" name="status" value={valid} />}
          <input name="q" defaultValue={q} placeholder="Name, phone, reference…" aria-label="Search orders" />
          <button className="btn small">Search</button>
        </form>
      </div>
      {orders.length ? (
        <table className="atable">
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Phone</th><th>Delivery</th><th>Date</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`}>{o.reference}</Link></td>
                <td>{o.customer_name}</td>
                <td>{o.phone}</td>
                <td>{o.delivery_zone}</td>
                <td>{o.created_at.toLocaleString("en-NG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                <td>{naira(o.total)}</td>
                <td><StatusPill status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="muted">No orders found.</p>
      )}
      <p className="muted small">
        &ldquo;All paid&rdquo; hides checkouts where the customer never finished paying; see &ldquo;Awaiting payment&rdquo; for those.
      </p>
    </>
  );
}
