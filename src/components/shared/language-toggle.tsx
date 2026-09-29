"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";

import { EnglishInputIcon } from "@/components/icons/brand";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * Figma header language switch (node 86:3761, "ri:english-input"): the "En"
 * glyph on Arabic pages; on English pages the Arabic letter "ع".
 */
export function LanguageToggle({ className }: { className?: string }) {
  const t = useTranslations("localeSwitcher");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const next: Locale = routing.locales.find((l) => l !== locale) ?? routing.defaultLocale;

  return (
    <button
      type="button"
      lang={next}
      title={t("label")}
      aria-label={t(next)}
      disabled={pending}
      onClick={() => startTransition(() => router.replace(pathname, { locale: next }))}
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-md text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
        className,
      )}
    >
      {next === "en" ? <EnglishInputIcon /> : <span className="text-display-lg leading-none font-bold">ع</span>}
    </button>
  );
}
