import { NextResponse } from "next/server";
import { paystack } from "@/lib/paystack";

export async function GET(req: Request) {
  const reference = new URL(req.url).searchParams.get("reference");
  if (!reference || !/^[\w-]{4,100}$/.test(reference)) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });
  }
  try {
    const res = await paystack<{ status: string; amount: number; reference: string; customer: { email: string } }>(
      `/transaction/verify/${encodeURIComponent(reference)}`
    );
    return NextResponse.json({ status: res.data.status, amount: res.data.amount / 100, reference: res.data.reference });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Verification failed" }, { status: 502 });
  }
}
