import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listProducts } from "@/lib/catalog";
import { categories } from "@/lib/products";
import { naira } from "@/lib/format";
import ProductArt from "@/components/ProductArt";
import { toggleStock } from "../../actions";

export default async function Products({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const products = await listProducts();
  return (
    <>
      <div className="section-head">
        <h1>Products</h1>
        <Link href="/admin/products/new" className="btn primary small">+ Add product</Link>
      </div>
      {saved && <p className="notice">Saved &ldquo;{saved}&rdquo;.</p>}
      <table className="atable">
        <thead>
          <tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td><ProductArt product={p} className="thumb" /></td>
              <td>
                <Link href={`/admin/products/${p.id}`}><strong>{p.name}</strong></Link>
                <div className="muted small">
                  {p.featured && "★ Bestseller · "}
                  {p.isNew && "New · "}
                  {p.images?.length ? `${p.images.length} photo(s)` : "No photos yet"}
                </div>
              </td>
              <td>{categories.find((c) => c.id === p.category)?.label}</td>
              <td>
                {naira(p.price)}
                {p.unit && <span className="muted small"> {p.unit}</span>}
              </td>
              <td>
                <form action={toggleStock}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className={`pill ${p.inStock ? "s-delivered" : "s-cancelled"}`} title="Click to change">
                    {p.inStock ? "In stock" : "Sold out"}
                  </button>
                </form>
              </td>
              <td className="r">
                <Link href={`/admin/products/${p.id}`}>Edit</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
