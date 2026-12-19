import Link from "next/link";
import { store } from "@/store.config";
import { categories } from "@/lib/products";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo light">
            {store.shortName}
            <span>.ng</span>
          </div>
          <p>{store.tagline}</p>
        </div>
        <div>
          <h4>Shop</h4>
          {categories.map((c) => (
            <Link key={c.id} href={`/shop?category=${c.id}`}>
              {c.label}
            </Link>
          ))}
        </div>
        <div>
          <h4>Help</h4>
          <Link href="/shipping-returns">Delivery & returns</Link>
          <Link href="/contact">Contact us</Link>
          <Link href="/about">About {store.name}</Link>
        </div>
        <div>
          <h4>Get in touch</h4>
          <a href={`https://wa.me/${store.contact.whatsapp}`}>WhatsApp</a>
          <a href={`mailto:${store.contact.email}`}>{store.contact.email}</a>
          <a href={store.social.instagram}>Instagram</a>
          <a href={store.social.tiktok}>TikTok</a>
        </div>
      </div>
      <div className="container footer-bottom">
        © {new Date().getFullYear()} {store.name}. Payments secured by Paystack.
      </div>
    </footer>
  );
}
