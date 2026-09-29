import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // E2E runs its own dev server next to yours; a separate build folder avoids clashing.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: {
    globalNotFound: true,
  },
};

export default withNextIntl(nextConfig);
