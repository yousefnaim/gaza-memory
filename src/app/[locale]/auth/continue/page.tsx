import { setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { safeNext } from "@/lib/safe-next";
import { getViewer } from "@/lib/session";

/** Google OAuth lands here: new accounts pick a type, others continue to `next`. */
export default async function AuthContinuePage({ params, searchParams }: PageProps<"/[locale]/auth/continue">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const next = safeNext((await searchParams).next, "");
  const viewer = await getViewer();

  if (!viewer) return redirect({ href: { pathname: "/login", query: { error: "google" } }, locale: locale as Locale });
  if (viewer.role === null) {
    return redirect({
      href: next ? { pathname: "/onboarding", query: { next } } : "/onboarding",
      locale: locale as Locale,
    });
  }
  return redirect({ href: next || "/", locale: locale as Locale });
}
