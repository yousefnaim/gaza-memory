"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

/** Switches between Arabic and English, keeping the current path. */
export function LocaleSwitcher() {
  const t = useTranslations("localeSwitcher");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const next: Locale = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;

  return (
    <Button
      variant="ghost"
      size="xs"
      disabled={pending}
      lang={next}
      title={t("label")}
      onClick={() => startTransition(() => router.replace(pathname, { locale: next }))}
    >
      {t(next)}
    </Button>
  );
}
