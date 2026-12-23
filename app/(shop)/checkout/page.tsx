import type { Metadata } from "next";
import { listProducts } from "@/lib/catalog";
import CheckoutView from "./CheckoutView";

export const metadata: Metadata = { title: "Checkout" };

export default async function Page() {
  return <CheckoutView catalogue={await listProducts()} />;
}
