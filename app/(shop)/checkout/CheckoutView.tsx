"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { priceCart } from "@/lib/pricing";
import { naira } from "@/lib/format";
import { store, type ShippingZoneId } from "@/store.config";
import type { Product } from "@/lib/products";

export default function CheckoutView({ catalogue }: { catalogue: Product[] }) {
  const { lines, ready } = useCart();
  const [zone, setZone] = useState<ShippingZoneId>("lagos");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!ready) return <div className="container section" />;

  const { items, subtotal, shipping, total } = priceCart(lines, zone, catalogue);
  if (!items.length)
    return (
      <div className="container section center">
        <h1>Nothing to check out</h1>
        <Link href="/shop" className="btn primary">Go shopping</Link>
      </div>
    );

  function customerFrom(form: HTMLFormElement) {
    const f = new FormData(form);
    return {
      name: String(f.get("name") || ""),
      email: String(f.get("email") || ""),
      phone: String(f.get("phone") || ""),
      address: String(f.get("address") || ""),
      notes: String(f.get("notes") || ""),
    };
  }

  async function payWithPaystack(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines, zone, customer: customerFrom(e.currentTarget) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start payment");
      window.location.href = data.authorization_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  }

  function orderOnWhatsApp(form: HTMLFormElement | null) {
    if (!form || !form.reportValidity()) return;
    const c = customerFrom(form);
    const z = store.shipping.zones.find((x) => x.id === zone)!;
    const text = [
      `Hello ${store.name}, I'd like to order:`,
      ...items.map((i) => `• ${i.qty} × ${i.product.name}${i.size ? ` (${i.size})` : ""} — ${naira(i.total)}`),
      `Delivery: ${z.label} — ${naira(shipping)}`,
      `Total: ${naira(total)}`,
      ``,
      `Name: ${c.name}`,
      `Phone: ${c.phone}`,
      `Address: ${c.address}`,
      c.notes && `Notes: ${c.notes}`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(`https://wa.me/${store.contact.whatsapp}?text=${encodeURIComponent(text)}`, "_blank");
  }

  return (
    <div className="container section">
      <h1>Checkout</h1>
      <form className="checkout" onSubmit={payWithPaystack} id="checkout">
        <div className="fields">
          <h3>Your details</h3>
          <label>Full name<input name="name" required autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label>Phone<input name="phone" type="tel" required autoComplete="tel" placeholder="080..." /></label>
          <h3>Delivery</h3>
          <div className="zones">
            {store.shipping.zones.map((z) => (
              <label key={z.id} className={`zone ${zone === z.id ? "on" : ""}`}>
                <input type="radio" name="zone" checked={zone === z.id} onChange={() => setZone(z.id)} />
                <span>
                  <strong>{z.label}</strong>
                  <span className="muted small">{z.eta}</span>
                </span>
                <span>{z.fee ? naira(z.fee) : "Free"}</span>
              </label>
            ))}
          </div>
          <label>
            Delivery address
            <textarea name="address" required={zone !== "pickup"} rows={3} autoComplete="street-address" />
          </label>
          <label>Order notes (optional)<textarea name="notes" rows={2} /></label>
        </div>
        <aside className="summary">
          <h3>Order summary</h3>
          {items.map((i) => (
            <div className="sum-row" key={i.product.slug + (i.size ?? "")}>
              <span>{i.qty} × {i.product.name}{i.size ? ` (${i.size})` : ""}</span>
              <span>{naira(i.total)}</span>
            </div>
          ))}
          <hr />
          <div className="sum-row"><span>Subtotal</span><span>{naira(subtotal)}</span></div>
          <div className="sum-row"><span>Delivery</span><span>{shipping ? naira(shipping) : "Free"}</span></div>
          <div className="sum-row total"><span>Total</span><strong>{naira(total)}</strong></div>
          {error && <p className="error">{error}</p>}
          <button className="btn primary wide" disabled={busy}>
            {busy ? "Redirecting to Paystack…" : `Pay ${naira(total)}`}
          </button>
          <button type="button" className="btn ghost wide" onClick={() => orderOnWhatsApp(document.getElementById("checkout") as HTMLFormElement)}>
            Order via WhatsApp instead
          </button>
          <p className="muted small">Card, bank transfer and USSD accepted, secured by Paystack.</p>
        </aside>
      </form>
    </div>
  );
}
