import type { Metadata } from "next";
import { store } from "@/store.config";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  const c = store.contact;
  return (
    <div className="container section narrow prose">
      <h1>Contact us</h1>
      <p>We&apos;re happy to help with sizing, fabric choices, custom orders and deliveries.</p>
      <ul className="contact-list">
        <li><strong>WhatsApp:</strong> <a href={`https://wa.me/${c.whatsapp}`}>Chat with us</a></li>
        <li><strong>Phone:</strong> <a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a></li>
        <li><strong>Email:</strong> <a href={`mailto:${c.email}`}>{c.email}</a></li>
        <li><strong>Location:</strong> {c.address}</li>
        <li><strong>Hours:</strong> {c.hours}</li>
      </ul>
    </div>
  );
}
