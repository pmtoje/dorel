import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getProductById } from "@/lib/catalog";
import { deleteProduct } from "../../../actions";
import ProductForm from "../ProductForm";
import ConfirmButton from "../ConfirmButton";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const product = Number.isInteger(id) ? await getProductById(id) : undefined;
  if (!product) notFound();
  return (
    <>
      <p className="crumbs"><Link href="/admin/products">Products</Link> / {product.name}</p>
      <div className="section-head">
        <h1>Edit product</h1>
        <a href={`/product/${product.slug}`} target="_blank">View in store ↗</a>
      </div>
      <ProductForm product={product} />
      <form action={deleteProduct} className="danger-zone">
        <input type="hidden" name="id" value={product.id} />
        <p className="muted small">Deleting removes the product and its photos from the store. Past orders keep their details.</p>
        <ConfirmButton message={`Delete "${product.name}"? This cannot be undone.`}>Delete product</ConfirmButton>
      </form>
    </>
  );
}
