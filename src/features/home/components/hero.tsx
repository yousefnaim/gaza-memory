import { useTranslations } from "next-intl";

import { PageHero } from "@/components/shared/page-hero";

/** Figma "Frame 14" (node 110:11299): 1654×625 photo card, radius 32, copy at the start edge. */
export function Hero() {
  const t = useTranslations("home.hero");

  return (
    <PageHero
      title={t("title")}
      subtitle={t("subtitle")}
      className="rounded-[32px] lg:h-[625px]"
      subtitleClassName="text-hero-muted"
    />
  );
}
