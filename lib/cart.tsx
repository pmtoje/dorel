"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CartLine } from "./pricing";

type CartCtx = {
  lines: CartLine[];
  count: number;
  add: (slug: string, size?: string, qty?: number) => void;
  setQty: (slug: string, size: string | undefined, qty: number) => void;
  remove: (slug: string, size?: string) => void;
  clear: () => void;
  ready: boolean;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "dorel-cart-v1";
const same = (l: CartLine, slug: string, size?: string) => l.slug === slug && (l.size ?? "") === (size ?? "");

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const value: CartCtx = {
    lines,
    ready,
    count: lines.reduce((s, l) => s + l.qty, 0),
    add: (slug, size, qty = 1) =>
      setLines((prev) => {
        const hit = prev.find((l) => same(l, slug, size));
        if (hit) return prev.map((l) => (l === hit ? { ...l, qty: Math.min(99, l.qty + qty) } : l));
        return [...prev, { slug, size, qty }];
      }),
    setQty: (slug, size, qty) =>
      setLines((prev) =>
        qty <= 0
          ? prev.filter((l) => !same(l, slug, size))
          : prev.map((l) => (same(l, slug, size) ? { ...l, qty: Math.min(99, qty) } : l))
      ),
    remove: (slug, size) => setLines((prev) => prev.filter((l) => !same(l, slug, size))),
    clear: () => setLines([]),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
