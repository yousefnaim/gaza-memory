/**
 * Public base URL: explicit override → Vercel's production domain (system env,
 * set on every Vercel build) → local dev.
 */
function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/** Locale-independent site facts. Translated copy lives in messages/*.json. */
export const siteConfig = {
  url: siteUrl(),
  themeColor: "#1b5e35",
} as const;
