"use client";

import Link from "next/link";
import { useState } from "react";
import { store } from "@/store.config";
import { categories } from "@/lib/products";
import { useCart } from "@/lib/cart";

export default function Header() {
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="announce">{store.announcement}</div>
      <header className="header">
        <div className="container header-inner">
          <button className="menu-btn" aria-label="Menu" onClick={() => setOpen(!open)}>
            ☰
          </button>
          <Link href="/" className="logo">
            {store.shortName}
            <span>.ng</span>
          </Link>
          <nav className={`nav ${open ? "open" : ""}`} onClick={() => setOpen(false)}>
            <Link href="/shop">Shop all</Link>
            {categories.map((c) => (
              <Link key={c.id} href={`/shop?category=${c.id}`}>
                {c.label}
              </Link>
            ))}
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <Link href="/cart" className="cart-link" aria-label="Cart">
            Bag <span className="cart-count">{ready ? count : 0}</span>
          </Link>
        </div>
      </header>
    </>
  );
}
