import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

/**
 * Paystack webhook — set this URL in Paystack: https://<your-domain>/api/paystack/webhook
 * Hook your order handling (email, Google Sheet, database, etc.) in where marked below.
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
  if (event.event === "charge.success") {
    const d = event.data;
    // TODO: save the order / notify the shop here.
    console.log("[order paid]", d.reference, d.amount / 100, d.customer?.email, JSON.stringify(d.metadata?.items ?? []));
  }
  return NextResponse.json({ ok: true });
}
