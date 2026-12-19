import { NextResponse } from "next/server";
import { store, type ShippingZoneId } from "@/store.config";
import { priceCart, type CartLine } from "@/lib/pricing";
import { paystack } from "@/lib/paystack";

type Body = {
  lines: CartLine[];
  zone: ShippingZoneId;
  customer: { name: string; email: string; phone: string; address: string; notes?: string };
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { customer } = body;
  if (!customer?.name || !customer?.phone || !/^\S+@\S+\.\S+$/.test(customer?.email ?? "")) {
    return NextResponse.json({ error: "Please fill in your name, email and phone." }, { status: 400 });
  }
  if (body.zone !== "pickup" && !customer.address) {
    return NextResponse.json({ error: "Please enter a delivery address." }, { status: 400 });
  }

  const zoneOk = store.shipping.zones.some((z) => z.id === body.zone);
  const cart = priceCart(Array.isArray(body.lines) ? body.lines.slice(0, 50) : [], zoneOk ? body.zone : "other");
  if (!cart.items.length) return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });

  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const reference = `DOREL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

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
          customer_name: customer.name,
          phone: customer.phone,
          address: customer.address,
          notes: customer.notes,
          delivery_zone: cart.zone.label,
          shipping: cart.shipping,
          items: cart.items.map((i) => ({ slug: i.product.slug, name: i.product.name, size: i.size, qty: i.qty, total: i.total })),
          custom_fields: [
            { display_name: "Customer", variable_name: "customer_name", value: customer.name },
            { display_name: "Phone", variable_name: "phone", value: customer.phone },
            { display_name: "Delivery", variable_name: "delivery_zone", value: cart.zone.label },
            { display_name: "Address", variable_name: "address", value: customer.address || "Pickup" },
            {
              display_name: "Items",
              variable_name: "items",
              value: cart.items.map((i) => `${i.qty}x ${i.product.name}${i.size ? ` (${i.size})` : ""}`).join(", "),
            },
          ],
        },
      }),
    });
    return NextResponse.json({ authorization_url: res.data.authorization_url, reference: res.data.reference });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Payment error" }, { status: 502 });
  }
}
