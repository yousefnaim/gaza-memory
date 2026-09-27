/** Locale-independent site facts. Translated copy lives in messages/*.json. */
export const siteConfig = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  themeColor: "#1b5e35",
} as const;
