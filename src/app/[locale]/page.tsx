import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";

import { Logo } from "@/components/shared/logo";
import { AppHeader } from "@/features/auth/components/app-header";
import type { Locale } from "@/i18n/routing";

export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale as Locale); // validated by the [locale] layout
  const t = useTranslations("app");

  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-8 bg-primary px-4 py-16 text-center text-primary-foreground">
        <Logo variant="mark" size={240} label="" />
        <h1 className="text-display-4xl font-bold">{t("name")}</h1>
      </main>
    </>
  );
}
