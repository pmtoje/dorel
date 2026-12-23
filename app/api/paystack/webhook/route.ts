import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { confirmPayment } from "@/lib/orders";

/**
 * Paystack webhook — set this URL in Paystack: https://<your-domain>/api/paystack/webhook
 * Marks orders as paid even if the customer closes the browser before returning to the site.
 */
export async function POST(req: Request) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  const raw = await req.text();
  const sig = req.headers.get("x-paystack-signature") ?? "";
  if (!key) return NextResponse.json({ ok: false }, { status: 503 });

  const expected = createHmac("sha512", key).update(raw).digest("hex");
  const valid = sig.length === expected.length && timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!valid) return NextResponse.json({ ok: false }, { status: 401 });

  const event = JSON.parse(raw);
  if (event.event === "charge.success" && typeof event.data?.reference === "string") {
    // Re-check with Paystack rather than trusting the webhook body alone.
    await confirmPayment(event.data.reference).catch((e) => console.error("[webhook]", e));
  }
  return NextResponse.json({ ok: true });
}
