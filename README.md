# Dorel.ng

Online store for **clothes and fabrics** — built with Next.js, payments via **Paystack**, with a WhatsApp ordering fallback.

## Features
- Home, shop (category filter, search, sort), product pages, bag, checkout, order confirmation
- Women / Men / Fabrics (sold per yard-piece) / Accessories
- Prices in Naira; delivery zones with flat fees and a free-delivery threshold
- Paystack checkout: totals are re-priced on the server, payment verified on return, signed webhook endpoint
- "Order via WhatsApp" button that sends the full order as a message
- Mobile-friendly design
- **Admin area at `/admin`** (see below)

## Admin area
Sign in at **`/admin`** with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

- **Dashboard** — orders waiting to be fulfilled, sales this month and all-time, product count
- **Orders** — every paid order with customer, phone, address, items and delivery zone; filter by status, search by name/phone/reference; change status (Paid → Processing → Shipped → Delivered, or Cancelled); one-click WhatsApp to the customer
- **Products** — add, edit and delete products; upload up to 8 photos each (JPG/PNG/WebP, 5 MB max) and choose the main photo; set price, "was" price for sales, sizes, unit for fabrics, Bestseller/New flags; mark items Sold out with one click

Orders are saved when the customer starts paying and marked **Paid** only after Paystack confirms the payment for the exact amount (on return to the site, or via the webhook). Checkouts that were never paid stay under "Awaiting payment".

Security: the login cookie is signed and HTTP-only, lasts 7 days, and failed logins are limited to 5 per 15 minutes. Change `ADMIN_PASSWORD` to change the password; changing `SESSION_SECRET` signs everyone out.

## White-label: where to change things
| What | File |
|---|---|
| Name, tagline, colours, contact, WhatsApp, socials, delivery fees | `store.config.ts` |
| Products, prices, sizes, descriptions, photos | **Admin → Products** (`lib/products.ts` only holds the sample products loaded on first start) |
| About / Contact / Delivery & returns text | `app/about`, `app/contact`, `app/shipping-returns` |
| Logo icon | `public/favicon.svg` |

**Product photos:** each product shows a generated fabric pattern until you upload photos in the admin. Photos are stored in the database.

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in the database, admin login and Paystack key
npm run dev                  # http://localhost:3000  (admin: /admin)
```

## Payments (Paystack)
1. Set `PAYSTACK_SECRET_KEY` (use `sk_test_…` while testing, `sk_live_…` for live).
2. Set `NEXT_PUBLIC_SITE_URL` to your domain, e.g. `https://dorel.ng`.
3. In the Paystack dashboard, set the webhook URL to `https://dorel.ng/api/paystack/webhook`.

Paid orders, with customer details and items, appear in your Paystack dashboard. Without a key the checkout asks customers to order via WhatsApp.

## Deploy
Needs Node 20+ and a Postgres database; tables and the sample products are created automatically on first start.

**Render (recommended):** create a Blueprint from this repo — `render.yaml` sets up the web service and a Postgres database and generates `SESSION_SECRET`. Then fill in `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PAYSTACK_SECRET_KEY` and `NEXT_PUBLIC_SITE_URL`.

**Vercel:** add a Postgres database (e.g. Neon) and set all the variables in `.env.example`.
