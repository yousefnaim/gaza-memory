import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  // Arabic-first: `/` always opens Arabic instead of following the browser language.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];

/** Writing direction per locale — drives `<html dir>` and logical utilities. */
export const localeDirection: Record<Locale, "rtl" | "ltr"> = {
  ar: "rtl",
  en: "ltr",
};
