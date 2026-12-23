"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { useCart } from "@/lib/cart";

export default function AddToCart({ product }: { product: Product }) {
  const { add } = useCart();
  const [size, setSize] = useState<string>();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const needsSize = !!product.sizes?.length;
  if (product.inStock === false)
    return (
      <div className="buy">
        <button className="btn primary wide" disabled>Sold out</button>
      </div>
    );

  return (
    <div className="buy">
      {needsSize && (
        <div>
          <p className="label">Size</p>
          <div className="sizes">
            {product.sizes!.map((s) => (
              <button key={s} className={`size ${size === s ? "on" : ""}`} onClick={() => setSize(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      <div>
        <p className="label">Quantity{product.unit ? ` (${product.unit})` : ""}</p>
        <div className="qty">
          <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Less">−</button>
          <span>{qty}</span>
          <button onClick={() => setQty(Math.min(99, qty + 1))} aria-label="More">+</button>
        </div>
      </div>
      <button
        className="btn primary wide"
        disabled={needsSize && !size}
        onClick={() => {
          add(product.slug, size, qty);
          setAdded(true);
        }}
      >
        {needsSize && !size ? "Select a size" : "Add to bag"}
      </button>
      {added && (
        <p className="added">
          Added to your bag. <Link href="/cart">View bag →</Link>
        </p>
      )}
    </div>
  );
}
