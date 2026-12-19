import { store, type ShippingZoneId } from "@/store.config";
import { getProduct } from "./products";

export type CartLine = { slug: string; size?: string; qty: number };

/** Prices a cart from the catalogue — never trust prices sent by the browser. */
export function priceCart(lines: CartLine[], zoneId: ShippingZoneId) {
  const items = lines
    .map((l) => {
      const p = getProduct(l.slug);
      const qty = Math.max(1, Math.min(99, Math.floor(Number(l.qty) || 0)));
      if (!p) return null;
      if (p.sizes && (!l.size || !p.sizes.includes(l.size))) return null;
      return { product: p, size: l.size, qty, total: p.price * qty };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const zone = store.shipping.zones.find((z) => z.id === zoneId) ?? store.shipping.zones[0];
  const shipping = subtotal >= store.shipping.freeOver ? 0 : zone.fee;
  return { items, subtotal, shipping, total: subtotal + shipping, zone };
}
