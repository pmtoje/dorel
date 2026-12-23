import Link from "next/link";
import type { Product } from "@/lib/products";
import { naira } from "@/lib/format";
import ProductArt from "./ProductArt";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.slug}`} className="card">
      <div className="card-media">
        <ProductArt product={product} className="art" />
        {product.inStock === false ? <span className="badge out">Sold out</span> : product.compareAt ? <span className="badge sale">Sale</span> : product.isNew ? <span className="badge">New</span> : null}
      </div>
      <div className="card-body">
        <h3>{product.name}</h3>
        <p className="price">
          {naira(product.price)}
          {product.unit && <span className="unit"> {product.unit}</span>}
          {product.compareAt && <s>{naira(product.compareAt)}</s>}
        </p>
      </div>
    </Link>
  );
}
