import Link from "next/link";
import type { Metadata } from "next";
import { store } from "@/store.config";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <div className="container section narrow prose">
      <h1>About {store.name}</h1>
      <p>
        {store.name} is a Nigerian fashion house selling ready-to-wear clothing and quality fabrics. We believe great
        style should be easy to find, fairly priced and delivered to your door.
      </p>
      <p>
        Our ready-to-wear pieces are cut and sewn by skilled local tailors. Our fabrics — Ankara, Adire, lace, Aso-Oke
        and George — are chosen for colour, feel and durability, whether you&apos;re dressing for owambe, the office or
        the weekend.
      </p>
      <p>Want something custom? Send us a message and we&apos;ll make it to your measurements.</p>
      <Link href="/shop" className="btn primary">Shop now</Link>
    </div>
  );
}
