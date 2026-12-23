import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { store } from "@/store.config";
import { categories } from "@/lib/products";
import { getProductBySlug, listProducts } from "@/lib/catalog";
import { naira } from "@/lib/format";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import AddToCart from "@/components/AddToCart";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: p.name, description: p.description } : {};
}

export default async function ProductPage({ params }: Params) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const cat = categories.find((c) => c.id === product.category)!;
  const related = (await listProducts({ category: product.category })).filter((p) => p.slug !== product.slug).slice(0, 4);
  const ask = encodeURIComponent(`Hi ${store.name}, I have a question about "${product.name}".`);

  return (
    <div className="container section">
      <p className="crumbs">
        <Link href="/shop">Shop</Link> / <Link href={`/shop?category=${cat.id}`}>{cat.label}</Link> / {product.name}
      </p>
      <div className="pdp">
        <div className="pdp-gallery">
          <ProductArt product={product} className="pdp-art" />
          {(product.images?.length ?? 0) > 1 && (
            <div className="thumbs">
              {product.images!.slice(1).map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt={product.name} />
              ))}
            </div>
          )}
        </div>
        <div className="pdp-info">
          <h1>{product.name}</h1>
          <p className="price big">
            {naira(product.price)}
            {product.unit && <span className="unit"> {product.unit}</span>}
            {product.compareAt && <s>{naira(product.compareAt)}</s>}
          </p>
          <div className="swatches">
            {product.colors.map((c) => (
              <span key={c} style={{ background: c }} />
            ))}
          </div>
          <p>{product.description}</p>
          <AddToCart product={product} />
          <ul className="details">
            {product.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p className="muted small">
            Need help with sizing or want this sewn in a different fabric?{" "}
            <a href={`https://wa.me/${store.contact.whatsapp}?text=${ask}`}>Ask us on WhatsApp</a>.
          </p>
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <h2>You may also like</h2>
          <div className="grid">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
