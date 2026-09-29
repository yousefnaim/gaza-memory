import { routing } from "@/i18n/routing";

/**
 * Validates a post-auth `next` target. Only same-origin relative paths are
 * allowed — anything that could leave the site (`//evil.com`, `/\evil.com`,
 * `https://…`, control characters) falls back to `/`. The locale prefix is
 * stripped so the caller can re-add the current one with the i18n router.
 */
export function safeNext(value: unknown, fallback = "/"): string {
  if (typeof value !== "string") return fallback;
  const next = value.trim();
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f\u007f\\]/.test(next)) return fallback;
  if (next.length > 512) return fallback;

  let url: URL;
  try {
    url = new URL(next, "http://local.invalid");
  } catch {
    return fallback;
  }
  if (url.origin !== "http://local.invalid") return fallback;

  let pathname = url.pathname;
  for (const locale of routing.locales) {
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) {
      pathname = pathname.slice(locale.length + 1) || "/";
      break;
    }
  }
  return `${pathname}${url.search}${url.hash}`;
}
