"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  adminConfigured,
  checkCredentials,
  clearFailures,
  endSession,
  loginBlocked,
  recordFailure,
  requireAdmin,
  startSession,
} from "@/lib/auth";
import { db } from "@/lib/db";
import { categories, PATTERNS } from "@/lib/products";
import { ORDER_STATUSES } from "@/lib/orders";

/* ---------- Login ---------- */

export async function login(_prev: { error?: string; email?: string } | undefined, form: FormData) {
  if (!adminConfigured()) return { error: "Admin login is not set up. Add ADMIN_EMAIL, ADMIN_PASSWORD and SESSION_SECRET." };
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const email = String(form.get("email") ?? "");
  if (loginBlocked(ip)) return { error: "Too many attempts. Please wait 15 minutes and try again.", email };

  const password = String(form.get("password") ?? "");
  if (!checkCredentials(email, password)) {
    recordFailure(ip);
    return { error: "Wrong email or password.", email };
  }
  clearFailures(ip);
  await startSession(email.trim().toLowerCase());
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/* ---------- Products ---------- */

const IMAGE_TYPES: Record<string, (b: Buffer) => boolean> = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP",
  "image/gif": (b) => b.subarray(0, 4).toString() === "GIF8",
};
const MAX_IMAGE = 5 * 1024 * 1024;

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const list = (v: FormDataEntryValue | null, sep: RegExp) =>
  String(v ?? "")
    .split(sep)
    .map((x) => x.trim())
    .filter(Boolean);

const imageId = (url: string) => url.match(/^\/api\/images\/([0-9a-f-]{36})$/i)?.[1];

export type ProductFormState = { error?: string } | undefined;

export async function saveProduct(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const sql = await db();
  const id = Number(form.get("id")) || null;

  const name = String(form.get("name") ?? "").trim();
  const slug = slugify(String(form.get("slug") ?? "") || name);
  const category = String(form.get("category"));
  const price = Math.round(Number(form.get("price")));
  const compareRaw = String(form.get("compareAt") ?? "").trim();
  const compareAt = compareRaw ? Math.round(Number(compareRaw)) : null;
  const unit = String(form.get("unit") ?? "").trim() || null;
  const sizes = list(form.get("sizes"), /,/);
  const colors = list(form.get("colors"), /[,\s]+/).filter((c) => /^#[0-9a-f]{3,8}$/i.test(c));
  const pattern = String(form.get("pattern"));
  const description = String(form.get("description") ?? "").trim();
  const details = list(form.get("details"), /\n/);
  const isNew = form.get("isNew") === "on";
  const featured = form.get("featured") === "on";
  const inStock = form.get("inStock") === "on";

  if (!name) return { error: "Please enter a product name." };
  if (!slug) return { error: "Please enter a web address (slug) using letters or numbers." };
  if (!categories.some((c) => c.id === category)) return { error: "Please choose a category." };
  if (!Number.isFinite(price) || price < 0) return { error: "Please enter a valid price." };
  if (compareAt !== null && (!Number.isFinite(compareAt) || compareAt <= price))
    return { error: "The 'was' price must be higher than the selling price, or left empty." };
  if (!PATTERNS.includes(pattern as (typeof PATTERNS)[number])) return { error: "Please choose a pattern." };

  const [clash] = await sql`SELECT id FROM products WHERE slug = ${slug} AND id IS DISTINCT FROM ${id}`;
  if (clash) return { error: `Another product already uses the web address "${slug}".` };

  // Photos: keep the ones still listed (in the chosen order), drop the removed ones, add new uploads.
  const existing = id ? ((await sql`SELECT images FROM products WHERE id = ${id}`)[0]?.images as string[] | undefined) ?? [] : [];
  const kept = form.getAll("keepImage").map(String).filter((u) => existing.includes(u));
  const removed = existing.filter((u) => !kept.includes(u));
  const cover = String(form.get("cover") ?? "");
  if (kept.includes(cover)) kept.sort((a, b) => (a === cover ? -1 : b === cover ? 1 : 0));

  const uploads = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (kept.length + uploads.length > 8) return { error: "A product can have at most 8 photos." };
  const added: string[] = [];
  for (const file of uploads) {
    if (file.size > MAX_IMAGE) return { error: `"${file.name}" is larger than 5 MB.` };
    const buf = Buffer.from(await file.arrayBuffer());
    const type = Object.keys(IMAGE_TYPES).find((t) => IMAGE_TYPES[t](buf));
    if (!type) return { error: `"${file.name}" is not a JPG, PNG, WebP or GIF image.` };
    const [row] = await sql`INSERT INTO images (content_type, data) VALUES (${type}, ${buf}) RETURNING id`;
    added.push(`/api/images/${row.id}`);
  }
  const images = [...kept, ...added];

  if (id) {
    await sql`
      UPDATE products SET slug = ${slug}, name = ${name}, category = ${category}, price = ${price}, compare_at = ${compareAt},
        unit = ${unit}, sizes = ${sizes}, colors = ${colors}, pattern = ${pattern}, images = ${images},
        description = ${description}, details = ${details}, is_new = ${isNew}, featured = ${featured}, in_stock = ${inStock},
        updated_at = now()
      WHERE id = ${id}`;
  } else {
    await sql`
      INSERT INTO products (slug, name, category, price, compare_at, unit, sizes, colors, pattern, images, description, details, is_new, featured, in_stock)
      VALUES (${slug}, ${name}, ${category}, ${price}, ${compareAt}, ${unit}, ${sizes}, ${colors}, ${pattern}, ${images},
              ${description}, ${details}, ${isNew}, ${featured}, ${inStock})`;
  }
  const removedIds = removed.map(imageId).filter(Boolean) as string[];
  if (removedIds.length) await sql`DELETE FROM images WHERE id = ANY(${removedIds}::uuid[])`;

  revalidatePath("/", "layout");
  redirect(`/admin/products?saved=${encodeURIComponent(name)}`);
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  const sql = await db();
  const id = Number(form.get("id"));
  const [row] = await sql`DELETE FROM products WHERE id = ${id} RETURNING images`;
  const ids = ((row?.images as string[]) ?? []).map(imageId).filter(Boolean) as string[];
  if (ids.length) await sql`DELETE FROM images WHERE id = ANY(${ids}::uuid[])`;
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function toggleStock(form: FormData) {
  await requireAdmin();
  const sql = await db();
  await sql`UPDATE products SET in_stock = NOT in_stock, updated_at = now() WHERE id = ${Number(form.get("id"))}`;
  revalidatePath("/", "layout");
}

/* ---------- Orders ---------- */

export async function updateOrderStatus(form: FormData) {
  await requireAdmin();
  const status = String(form.get("status"));
  if (!ORDER_STATUSES.some((s) => s.id === status)) return;
  const sql = await db();
  const id = Number(form.get("id"));
  await sql`UPDATE orders SET status = ${status}, updated_at = now() WHERE id = ${id}`;
  revalidatePath("/admin", "layout");
}
