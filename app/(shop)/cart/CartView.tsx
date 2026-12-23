"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { priceCart } from "@/lib/pricing";
import { naira } from "@/lib/format";
import { store } from "@/store.config";
import ProductArt from "@/components/ProductArt";
import type { Product } from "@/lib/products";

export default function CartView({ catalogue }: { catalogue: Product[] }) {
  const { lines, setQty, remove, ready } = useCart();
  if (!ready) return <div className="container section" />;
  const { items, subtotal } = priceCart(lines, "lagos", catalogue);

  if (!items.length)
    return (
      <div className="container section center">
        <h1>Your bag is empty</h1>
        <p className="muted">Find something you love.</p>
        <Link href="/shop" className="btn primary">Start shopping</Link>
      </div>
    );

  const toFree = store.shipping.freeOver - subtotal;
  return (
    <div className="container section">
      <h1>Your bag</h1>
      <div className="cart">
        <div className="lines">
          {items.map(({ product, size, qty, total }) => (
            <div className="line" key={product.slug + (size ?? "")}>
              <ProductArt product={product} className="line-art" />
              <div className="line-info">
                <Link href={`/product/${product.slug}`}><strong>{product.name}</strong></Link>
                <span className="muted small">
                  {size ? `Size ${size} · ` : ""}
                  {naira(product.price)} {product.unit ?? "each"}
                </span>
                <div className="qty small">
                  <button onClick={() => setQty(product.slug, size, qty - 1)} aria-label="Less">−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(product.slug, size, qty + 1)} aria-label="More">+</button>
                </div>
              </div>
              <div className="line-end">
                <strong>{naira(total)}</strong>
                <button className="link" onClick={() => remove(product.slug, size)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        <aside className="summary">
          <div className="sum-row"><span>Subtotal</span><strong>{naira(subtotal)}</strong></div>
          <p className="muted small">
            {toFree > 0
              ? `Add ${naira(toFree)} more for free delivery.`
              : "You qualify for free delivery!"}{" "}
            Delivery is calculated at checkout.
          </p>
          <Link href="/checkout" className="btn primary wide">Checkout</Link>
          <Link href="/shop" className="btn ghost wide">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
