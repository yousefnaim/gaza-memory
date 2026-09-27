import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";

import { SiteHeader } from "@/components/layout/site-header";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale as Locale); // validated by the [locale] layout
  const t = useTranslations();

  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-primary px-4 py-16 text-center text-primary-foreground">
        <Logo variant="mark" size={220} label="" />
        <h1 className="text-display-3xl font-bold">{t("app.name")}</h1>
        <p className="max-w-xl text-display-lg text-primary-foreground/85">{t("app.tagline")}</p>
        <p className="text-base text-primary-foreground/70">{t("home.comingSoon")}</p>
        {process.env.NODE_ENV !== "production" && (
          <Button asChild variant="secondary" className="mt-4">
            <Link href="/design-system">{t("home.designSystem")}</Link>
          </Button>
        )}
      </main>
    </>
  );
}
