import "server-only";
import { db } from "./db";
import type { Category, Product } from "./products";

type Row = {
  id: number;
  slug: string;
  name: string;
  category: Category;
  price: number;
  compare_at: number | null;
  unit: string | null;
  sizes: string[];
  colors: string[];
  pattern: Product["pattern"];
  images: string[];
  description: string;
  details: string[];
  is_new: boolean;
  featured: boolean;
  in_stock: boolean;
};

export function toProduct(r: Row): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    price: r.price,
    compareAt: r.compare_at ?? undefined,
    unit: r.unit ?? undefined,
    sizes: r.sizes.length ? r.sizes : undefined,
    colors: r.colors.length ? r.colors : ["#1f1a2e", "#c99a3b"],
    pattern: r.pattern,
    images: r.images,
    description: r.description,
    details: r.details,
    isNew: r.is_new,
    featured: r.featured,
    inStock: r.in_stock,
  };
}

export async function listProducts(opts: { category?: Category } = {}) {
  const sql = await db();
  const rows = opts.category
    ? await sql<Row[]>`SELECT * FROM products WHERE category = ${opts.category} ORDER BY featured DESC, created_at DESC, id`
    : await sql<Row[]>`SELECT * FROM products ORDER BY featured DESC, created_at DESC, id`;
  return rows.map(toProduct);
}

export async function getProductBySlug(slug: string) {
  const sql = await db();
  const [row] = await sql<Row[]>`SELECT * FROM products WHERE slug = ${slug}`;
  return row ? toProduct(row) : undefined;
}

export async function getProductById(id: number) {
  const sql = await db();
  const [row] = await sql<Row[]>`SELECT * FROM products WHERE id = ${id}`;
  return row ? toProduct(row) : undefined;
}

export async function getProductsBySlugs(slugs: string[]) {
  if (!slugs.length) return [];
  const sql = await db();
  const rows = await sql<Row[]>`SELECT * FROM products WHERE slug = ANY(${slugs})`;
  return rows.map(toProduct);
}
