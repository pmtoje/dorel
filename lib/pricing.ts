import { store, type ShippingZoneId } from "@/store.config";
import type { Product } from "./products";

export type CartLine = { slug: string; size?: string; qty: number };

/**
 * Prices a cart against a product list. On the server, pass products loaded
 * from the database — never trust prices sent by the browser.
 */
export function priceCart(lines: CartLine[], zoneId: ShippingZoneId, catalogue: Product[]) {
  const bySlug = new Map(catalogue.map((p) => [p.slug, p]));
  const items = lines
    .map((l) => {
      const p = bySlug.get(l.slug);
      const qty = Math.max(1, Math.min(99, Math.floor(Number(l.qty) || 0)));
      if (!p || p.inStock === false) return null;
      if (p.sizes && (!l.size || !p.sizes.includes(l.size))) return null;
      return { product: p, size: p.sizes ? l.size : undefined, qty, total: p.price * qty };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const zone = store.shipping.zones.find((z) => z.id === zoneId) ?? store.shipping.zones[0];
  const shipping = subtotal >= store.shipping.freeOver ? 0 : zone.fee;
  return { items, subtotal, shipping, total: subtotal + shipping, zone };
}
