import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { naira } from "@/lib/format";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STATUSES, type Order } from "@/lib/orders";
import { updateOrderStatus } from "../../../actions";
import StatusPill from "../../../StatusPill";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const sql = await db();
  const [o] = await sql<Order[]>`SELECT * FROM orders WHERE id = ${id}`;
  if (!o) notFound();
  const phone = o.phone.replace(/\D/g, "").replace(/^0/, "234");
  const fmt = (d: Date | null) => (d ? d.toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" }) : "—");

  return (
    <>
      <p className="crumbs"><Link href="/admin/orders">Orders</Link> / {o.reference}</p>
      <div className="section-head">
        <h1>{o.reference}</h1>
        <StatusPill status={o.status} />
      </div>
      <div className="order-grid">
        <div className="panel">
          <h3>Items</h3>
          <table className="atable plain">
            <tbody>
              {o.items.map((i, n) => (
                <tr key={n}>
                  <td>
                    <Link href={`/product/${i.slug}`} target="_blank">{i.name}</Link>
                    {i.size && <span className="muted"> · Size {i.size}</span>}
                  </td>
                  <td>{i.qty} × {naira(i.price)}</td>
                  <td className="r">{naira(i.total)}</td>
                </tr>
              ))}
              <tr><td colSpan={2}>Subtotal</td><td className="r">{naira(o.subtotal)}</td></tr>
              <tr><td colSpan={2}>Delivery ({o.delivery_zone})</td><td className="r">{o.shipping ? naira(o.shipping) : "Free"}</td></tr>
              <tr className="total"><td colSpan={2}>Total</td><td className="r">{naira(o.total)}</td></tr>
            </tbody>
          </table>
          <h3>Status</h3>
          <form action={updateOrderStatus} className="row">
            <input type="hidden" name="id" value={o.id} />
            <select name="status" defaultValue={o.status} aria-label="Order status" style={{ width: "auto" }}>
              {ORDER_STATUSES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
            <button className="btn primary small">Update status</button>
          </form>
        </div>
        <div className="panel">
          <h3>Customer</h3>
          <p>
            <strong>{o.customer_name}</strong><br />
            <a href={`tel:${o.phone}`}>{o.phone}</a><br />
            <a href={`mailto:${o.email}`}>{o.email}</a>
          </p>
          <a className="btn small" href={`https://wa.me/${phone}`} target="_blank">Message on WhatsApp</a>
          <h3>Delivery</h3>
          <p>{o.delivery_zone}<br />{o.address || "Pickup"}</p>
          {o.notes && (<><h3>Notes</h3><p>{o.notes}</p></>)}
          <h3>Payment</h3>
          <p className="small">
            Ordered: {fmt(o.created_at)}<br />
            Paid: {fmt(o.paid_at)}{o.payment_channel ? ` (${o.payment_channel})` : ""}
          </p>
        </div>
      </div>
    </>
  );
}
