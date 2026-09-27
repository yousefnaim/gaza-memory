import createMiddleware from "next-intl/middleware";

import { routing } from "@/i18n/routing";

/** Detects the locale and redirects `/` → `/ar` (or the visitor's preferred locale). */
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: "/((?!api|_next|_vercel|.*\..*).*)",
};
