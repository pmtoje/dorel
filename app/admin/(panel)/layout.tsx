import Link from "next/link";
import type { Metadata } from "next";
import { store } from "@/store.config";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="admin">
      <aside className="admin-side">
        <Link href="/admin" className="logo light">
          {store.shortName}
          <span>.ng</span>
        </Link>
        <nav>
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/orders">Orders</Link>
          <Link href="/admin/products">Products</Link>
          <Link href="/admin/products/new">+ Add product</Link>
          <a href="/" target="_blank">View store ↗</a>
        </nav>
        <div className="admin-user">
          <span className="small">{admin.email}</span>
          <form action={logout}>
            <button className="link light">Sign out</button>
          </form>
        </div>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
