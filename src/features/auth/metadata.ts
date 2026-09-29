import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { toLocale } from "@/lib/email";

type Screen = "login" | "choose" | "register" | "onboarding" | "forgot" | "otp" | "reset" | "welcome" | "application";

/** Title for an auth screen; auth pages are never indexed. */
export async function authMetadata(params: Promise<{ locale: string }>, screen: Screen): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: toLocale(locale), namespace: "auth" });
  return { title: t(`${screen}.metaTitle`), robots: { index: false, follow: false } };
}
