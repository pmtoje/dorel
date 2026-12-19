# Dorel.ng

Online store for **clothes and fabrics** — built with Next.js, payments via **Paystack**, with a WhatsApp ordering fallback.

## Features
- Home, shop (category filter, search, sort), product pages, bag, checkout, order confirmation
- Women / Men / Fabrics (sold per yard-piece) / Accessories
- Prices in Naira; delivery zones with flat fees and a free-delivery threshold
- Paystack checkout: totals are re-priced on the server, payment verified on return, signed webhook endpoint
- "Order via WhatsApp" button that sends the full order as a message
- Mobile-friendly design

## White-label: where to change things
| What | File |
|---|---|
| Name, tagline, colours, contact, WhatsApp, socials, delivery fees | `store.config.ts` |
| Products, prices, sizes, descriptions, photos | `lib/products.ts` |
| About / Contact / Delivery & returns text | `app/about`, `app/contact`, `app/shipping-returns` |
| Logo icon | `public/favicon.svg` |

**Product photos:** each product shows a generated fabric pattern until you add a photo: set `image: "https://..."` (or put a file in `public/products/` and use `image: "/products/name.jpg"`).

## Run locally
```bash
npm install
cp .env.example .env.local   # add your Paystack secret key
npm run dev                  # http://localhost:3000
```

## Payments (Paystack)
1. Set `PAYSTACK_SECRET_KEY` (use `sk_test_…` while testing, `sk_live_…` for live).
2. Set `NEXT_PUBLIC_SITE_URL` to your domain, e.g. `https://dorel.ng`.
3. In the Paystack dashboard, set the webhook URL to `https://dorel.ng/api/paystack/webhook`.

Paid orders, with customer details and items, appear in your Paystack dashboard. Without a key the checkout asks customers to order via WhatsApp.

## Deploy
Works on Vercel or Render (`render.yaml` included). Add the two environment variables above.
