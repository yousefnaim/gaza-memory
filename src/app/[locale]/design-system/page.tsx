import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { AppHeader } from "@/features/auth/components/app-header";
import { AuthShowcase } from "@/features/design-system/components/auth-showcase";
import { ButtonShowcase } from "@/features/design-system/components/button-showcase";
import { ControlsShowcase } from "@/features/design-system/components/controls-showcase";
import { ColorPalette, RadiusAndSpacing, TypographyScale } from "@/features/design-system/components/foundations";
import { IconShowcase } from "@/features/design-system/components/icon-showcase";
import { InputShowcase } from "@/features/design-system/components/input-showcase";
import { routing } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/design-system">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "designSystem",
  });
  return { title: t("title"), robots: { index: false } };
}

/** Living style guide — development only. */
export default function DesignSystemPage({ params }: PageProps<"/[locale]/design-system">) {
  if (process.env.NODE_ENV === "production") notFound();

  const { locale } = use(params);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = useTranslations("designSystem");

  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-10">
        <h1 className="text-display-3xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-display-lg text-muted-foreground">{t("subtitle")}</p>
        <ColorPalette />
        <TypographyScale />
        <RadiusAndSpacing />
        <ButtonShowcase />
        <InputShowcase />
        <ControlsShowcase />
        <AuthShowcase />
        <IconShowcase />
      </main>
      <SiteFooter />
    </>
  );
}
