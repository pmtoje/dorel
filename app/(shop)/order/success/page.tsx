"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/lib/cart";
import { naira } from "@/lib/format";
import { store } from "@/store.config";

function Result() {
  const params = useSearchParams();
  const reference = params.get("reference") || params.get("trxref");
  const { clear } = useCart();
  const [state, setState] = useState<{ status?: string; amount?: number; error?: string }>({});

  useEffect(() => {
    if (!reference) return setState({ error: "No payment reference found." });
    fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`)
      .then((r) => r.json())
      .then((d) => {
        setState(d);
        if (d.status === "success") clear();
      })
      .catch(() => setState({ error: "Could not confirm your payment." }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference]);

  if (!state.status && !state.error) return <p className="muted">Confirming your payment…</p>;

  if (state.status === "success")
    return (
      <>
        <h1>Thank you! 🎉</h1>
        <p>
          We&apos;ve received your payment of <strong>{naira(state.amount!)}</strong>. Your order reference is{" "}
          <strong>{reference}</strong>.
        </p>
        <p className="muted">A receipt has been emailed to you. We&apos;ll contact you shortly about delivery.</p>
        <Link href="/shop" className="btn primary">Continue shopping</Link>
      </>
    );

  return (
    <>
      <h1>Payment not completed</h1>
      <p className="muted">{state.error ?? `Status: ${state.status}`}. Your bag has been kept.</p>
      <p>
        If you were debited, please contact us on{" "}
        <a href={`https://wa.me/${store.contact.whatsapp}`}>WhatsApp</a> with reference <strong>{reference}</strong>.
      </p>
      <Link href="/checkout" className="btn primary">Try again</Link>
    </>
  );
}

export default function Success() {
  return (
    <div className="container section center narrow">
      <Suspense>
        <Result />
      </Suspense>
    </div>
  );
}
