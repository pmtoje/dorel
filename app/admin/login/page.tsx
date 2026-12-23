import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { store } from "@/store.config";
import { currentAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <div className="admin-login">
      <div className="login-card">
        <div className="logo">
          {store.shortName}
          <span>.ng</span>
        </div>
        <p className="muted">Sign in to manage products and orders.</p>
        <LoginForm />
      </div>
    </div>
  );
}
