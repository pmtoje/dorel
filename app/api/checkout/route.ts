import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { store, type ShippingZoneId } from "@/store.config";
import { priceCart, type CartLine } from "@/lib/pricing";
import { paystack } from "@/lib/paystack";
import { getProductsBySlugs } from "@/lib/catalog";
import { db } from "@/lib/db";

type Body = {
  lines: CartLine[];
  zone: ShippingZoneId;
  customer: { name: string; email: string; phone: string; address: string; notes?: string };
};

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const customer = {
    name: clip(body.customer?.name, 120),
    email: clip(body.customer?.email, 200),
    phone: clip(body.customer?.phone, 40),
    address: clip(body.customer?.address, 500),
    notes: clip(body.customer?.notes, 1000),
  };
  if (!customer.name || !customer.phone || !/^\S+@\S+\.\S+$/.test(customer.email)) {
    return NextResponse.json({ error: "Please fill in your name, email and phone." }, { status: 400 });
  }
  if (body.zone !== "pickup" && !customer.address) {
    return NextResponse.json({ error: "Please enter a delivery address." }, { status: 400 });
  }
  if (!process.env.PAYSTACK_SECRET_KEY) {
    return NextResponse.json({ error: "Card payments are not set up yet. Please order via WhatsApp." }, { status: 503 });
  }

  const lines = Array.isArray(body.lines) ? body.lines.slice(0, 50) : [];
  const catalogue = await getProductsBySlugs([...new Set(lines.map((l) => String(l.slug)))]);
  const zoneOk = store.shipping.zones.some((z) => z.id === body.zone);
  const cart = priceCart(lines, zoneOk ? body.zone : "other", catalogue);
  if (!cart.items.length) return NextResponse.json({ error: "Your bag is empty or items are sold out." }, { status: 400 });

  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const reference = `DOREL-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
  const items = cart.items.map((i) => ({
    slug: i.product.slug,
    name: i.product.name,
    size: i.size,
    qty: i.qty,
    price: i.product.price,
    total: i.total,
  }));

  const sql = await db();
  await sql`
    INSERT INTO orders (reference, customer_name, email, phone, address, notes, delivery_zone, subtotal, shipping, total, items)
    VALUES (${reference}, ${customer.name}, ${customer.email}, ${customer.phone}, ${customer.address}, ${customer.notes},
            ${cart.zone.label}, ${cart.subtotal}, ${cart.shipping}, ${cart.total}, ${sql.json(items)})`;

  try {
    const res = await paystack<{ authorization_url: string; reference: string }>("/transaction/initialize", {
      method: "POST",
      body: JSON.stringify({
        email: customer.email,
        amount: cart.total * 100, // kobo
        currency: "NGN",
        reference,
        callback_url: `${site}/order/success`,
        metadata: {
          custom_fields: [
            { display_name: "Customer", variable_name: "customer_name", value: customer.name },
            { display_name: "Phone", variable_name: "phone", value: customer.phone },
            { display_name: "Delivery", variable_name: "delivery_zone", value: cart.zone.label },
            {
              display_name: "Items",
              variable_name: "items",
              value: items.map((i) => `${i.qty}x ${i.name}${i.size ? ` (${i.size})` : ""}`).join(", "),
            },
          ],
        },
      }),
    });
    return NextResponse.json({ authorization_url: res.data.authorization_url, reference: res.data.reference });
  } catch (e) {
    await sql`UPDATE orders SET status = 'cancelled', notes = notes || ' [payment could not start]' WHERE reference = ${reference}`;
    return NextResponse.json({ error: e instanceof Error ? e.message : "Payment error" }, { status: 502 });
  }
}
