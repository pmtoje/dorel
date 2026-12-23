import type { Metadata } from "next";
import { store } from "@/store.config";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "Delivery & returns" };

export default function ShippingReturns() {
  return (
    <div className="container section narrow prose">
      <h1>Delivery & returns</h1>
      <h2>Delivery</h2>
      <table className="table">
        <thead><tr><th>Zone</th><th>Fee</th><th>Time</th></tr></thead>
        <tbody>
          {store.shipping.zones.map((z) => (
            <tr key={z.id}><td>{z.label}</td><td>{z.fee ? naira(z.fee) : "Free"}</td><td>{z.eta}</td></tr>
          ))}
        </tbody>
      </table>
      <p>Delivery is free on orders of {naira(store.shipping.freeOver)} or more. Made-to-order items ship once ready.</p>
      <h2>Returns & exchanges</h2>
      <p>
        Unworn ready-to-wear items with tags attached can be exchanged within 7 days of delivery. Because fabrics are
        cut to length, fabric sales are final unless the item arrives damaged or incorrect.
      </p>
      <p>To start an exchange, message us with your order reference.</p>
    </div>
  );
}
