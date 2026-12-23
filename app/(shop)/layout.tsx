import { store } from "@/store.config";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// Products come from the database, so pages are rendered per request.
export const dynamic = "force-dynamic";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <Header />
      <main>{children}</main>
      <Footer />
      <a className="wa-float" href={`https://wa.me/${store.contact.whatsapp}`} aria-label="Chat on WhatsApp">
        Chat with us
      </a>
    </CartProvider>
  );
}
