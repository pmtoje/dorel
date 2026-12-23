import "server-only";
import postgres from "postgres";
import { seedProducts } from "./products";

const url = process.env.DATABASE_URL;

declare global {
  // eslint-disable-next-line no-var
  var __dorelSql: postgres.Sql | undefined;
  // eslint-disable-next-line no-var
  var __dorelReady: Promise<void> | undefined;
}

function client() {
  if (!url) throw new Error("DATABASE_URL is not set");
  if (!globalThis.__dorelSql) {
    const local = /localhost|127\.0\.0\.1/.test(url);
    globalThis.__dorelSql = postgres(url, { max: 5, ssl: local ? false : "require", onnotice: () => {} });
  }
  return globalThis.__dorelSql;
}

async function migrate(sql: postgres.Sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL CHECK (price >= 0),
      compare_at INTEGER,
      unit TEXT,
      sizes TEXT[] NOT NULL DEFAULT '{}',
      colors TEXT[] NOT NULL DEFAULT '{}',
      pattern TEXT NOT NULL DEFAULT 'plain',
      images TEXT[] NOT NULL DEFAULT '{}',
      description TEXT NOT NULL DEFAULT '',
      details TEXT[] NOT NULL DEFAULT '{}',
      is_new BOOLEAN NOT NULL DEFAULT false,
      featured BOOLEAN NOT NULL DEFAULT false,
      in_stock BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS images (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      content_type TEXT NOT NULL,
      data BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      reference TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending_payment',
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      delivery_zone TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      shipping INTEGER NOT NULL,
      total INTEGER NOT NULL,
      items JSONB NOT NULL,
      payment_channel TEXT,
      paid_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status, created_at DESC)`;

  const [{ count }] = await sql<{ count: number }[]>`SELECT count(*)::int AS count FROM products`;
  if (count === 0) {
    for (const p of seedProducts) {
      await sql`
        INSERT INTO products (slug, name, category, price, compare_at, unit, sizes, colors, pattern, description, details, is_new, featured)
        VALUES (${p.slug}, ${p.name}, ${p.category}, ${p.price}, ${p.compareAt ?? null}, ${p.unit ?? null},
                ${p.sizes ?? []}, ${p.colors}, ${p.pattern}, ${p.description}, ${p.details}, ${!!p.isNew}, ${!!p.featured})
        ON CONFLICT (slug) DO NOTHING`;
    }
  }
}

/** Returns a ready database client (creates tables and sample products on first use). */
export async function db() {
  const sql = client();
  if (!globalThis.__dorelReady) {
    globalThis.__dorelReady = migrate(sql).catch((e) => {
      globalThis.__dorelReady = undefined;
      throw e;
    });
  }
  await globalThis.__dorelReady;
  return sql;
}
