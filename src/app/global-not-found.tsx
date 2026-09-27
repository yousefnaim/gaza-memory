import type { Metadata } from "next";
import Link from "next/link";

import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = { title: "404" };

/** Paths outside any locale (the proxy normally prefixes them, so this is rare). */
export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl" className={fontVariables}>
      <body className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
        <h1 className="text-display-2xl font-bold">404</h1>
        <p className="text-muted-foreground">الصفحة غير موجودة · Page not found</p>
        <Link href="/" className="font-bold text-primary underline-offset-4 hover:underline">
          ذاكرة غزة
        </Link>
      </body>
    </html>
  );
}
