import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container section center">
      <h1>Page not found</h1>
      <p className="muted">That page doesn&apos;t exist.</p>
      <Link href="/shop" className="btn primary">Go to the shop</Link>
    </div>
  );
}
