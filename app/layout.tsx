import type { Metadata } from "next";
import { store } from "@/store.config";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${store.name} — ${store.tagline}`, template: `%s · ${store.name}` },
  description: store.description,
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const c = store.colors;
  return (
    <html lang="en">
      <body
        style={
          {
            "--ink": c.ink,
            "--accent": c.accent,
            "--accent-soft": c.accentSoft,
            "--cream": c.cream,
            "--gold": c.gold,
          } as React.CSSProperties
        }
      >
        {children}
      </body>
    </html>
  );
}
