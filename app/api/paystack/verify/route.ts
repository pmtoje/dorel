import { NextResponse } from "next/server";
import { confirmPayment } from "@/lib/orders";

export async function GET(req: Request) {
  const reference = new URL(req.url).searchParams.get("reference");
  if (!reference || !/^[\w-]{4,100}$/.test(reference)) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });
  }
  try {
    const result = await confirmPayment(reference);
    return NextResponse.json({ ...result, reference });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Verification failed" }, { status: 502 });
  }
}
