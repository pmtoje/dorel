import Link from "next/link";
import { store } from "@/store.config";
import { categories } from "@/lib/products";
import { listProducts } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import ProductArt from "@/components/ProductArt";

export default async function Home() {
  const products = await listProducts();
  const featured = products.filter((p) => p.featured);
  const fabrics = products.filter((p) => p.category === "fabrics");
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <p className="eyebrow">New season · Ready-to-wear & fabrics</p>
            <h1>Dress the moment.</h1>
            <p className="lead">{store.description}</p>
            <div className="row">
              <Link href="/shop" className="btn primary">Shop the collection</Link>
              <Link href="/shop?category=fabrics" className="btn ghost">Browse fabrics</Link>
            </div>
          </div>
          <div className="hero-art">
            {featured.slice(0, 3).map((p) => (
              <ProductArt key={p.slug} product={p} className="hero-tile" />
            ))}
          </div>
        </div>
      </section>

      <section className="container section">
        <h2>Shop by category</h2>
        <div className="cats">
          {categories.map((c) => {
            const sample = products.find((p) => p.category === c.id);
            return (
              <Link key={c.id} href={`/shop?category=${c.id}`} className="cat">
                {sample ? <ProductArt product={sample} className="cat-art" /> : <div className="cat-art" />}
                <div>
                  <h3>{c.label}</h3>
                  <p>{c.blurb}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Bestsellers</h2>
          <Link href="/shop">View all →</Link>
        </div>
        <div className="grid">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      <section className="band">
        <div className="container band-inner">
          <div>
            <h2>Fabrics by the yard</h2>
            <p>
              Ankara, Adire, lace, Aso-Oke and George, picked for quality and colour. Buy for your tailor, or ask us
              to sew it for you.
            </p>
            <Link href="/shop?category=fabrics" className="btn light">Shop fabrics</Link>
          </div>
          <div className="grid small">
            {fabrics.slice(0, 4).map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="container section perks">
        <div><h3>Nationwide delivery</h3><p>Lagos in 1–2 days, every state in under a week.</p></div>
        <div><h3>Secure payment</h3><p>Pay by card, bank transfer or USSD through Paystack.</p></div>
        <div><h3>Easy returns</h3><p>Unworn ready-to-wear can be exchanged within 7 days.</p></div>
        <div><h3>Talk to a person</h3><p>Questions about sizing or fabric? Chat with us on WhatsApp.</p></div>
      </section>
    </>
  );
}
