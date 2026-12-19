import Link from "next/link";
import type { Metadata } from "next";
import { categories, products, type Category } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

export const metadata: Metadata = { title: "Shop" };

type Search = { category?: string; sort?: string; q?: string };

export default async function Shop({ searchParams }: { searchParams: Promise<Search> }) {
  const { category, sort, q } = await searchParams;
  const cat = categories.find((c) => c.id === category);
  let list = products.filter((p) => !cat || p.category === (cat.id as Category));
  if (q) {
    const term = q.toLowerCase();
    list = list.filter((p) => (p.name + " " + p.description).toLowerCase().includes(term));
  }
  if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);

  const href = (params: Search) => {
    const sp = new URLSearchParams();
    const merged = { category, sort, q, ...params };
    Object.entries(merged).forEach(([k, v]) => v && sp.set(k, v));
    const s = sp.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  return (
    <div className="container section">
      <h1>{cat ? cat.label : "Shop all"}</h1>
      {cat && <p className="muted">{cat.blurb}</p>}
      <div className="toolbar">
        <div className="chips">
          <Link href={href({ category: undefined })} className={`chip ${!cat ? "on" : ""}`}>All</Link>
          {categories.map((c) => (
            <Link key={c.id} href={href({ category: c.id })} className={`chip ${cat?.id === c.id ? "on" : ""}`}>
              {c.label}
            </Link>
          ))}
        </div>
        <form className="search" action="/shop">
          {category && <input type="hidden" name="category" value={category} />}
          <input name="q" defaultValue={q} placeholder="Search…" aria-label="Search" />
          <select name="sort" defaultValue={sort ?? ""} aria-label="Sort">
            <option value="">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
          <button className="btn small">Go</button>
        </form>
      </div>
      {list.length ? (
        <div className="grid">
          {list.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      ) : (
        <p className="muted">No items match your search.</p>
      )}
    </div>
  );
}
