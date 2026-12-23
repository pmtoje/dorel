import type { Metadata } from "next";
import { listProducts } from "@/lib/catalog";
import CartView from "./CartView";

export const metadata: Metadata = { title: "Your bag" };

export default async function Page() {
  return <CartView catalogue={await listProducts()} />;
}
