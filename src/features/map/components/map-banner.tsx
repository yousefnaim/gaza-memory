import { useTranslations } from "next-intl";

/** Figma "Section - SubheaderContextBanner" (node 203:7839): 1654×195 deep-green banner, copy at the start edge. */
export function MapBanner() {
  const t = useTranslations("map.banner");

  return (
    <section className="mx-4 mt-[29px] flex items-center rounded-lg bg-cta px-6 py-10 lg:mx-[37px] lg:min-h-[195px] lg:px-[74px]">
      <div className="flex max-w-[756px] flex-col items-start gap-2">
        <h1 className="text-display-2xl font-bold text-primary-foreground lg:text-display-3xl">{t("title")}</h1>
        <p className="text-base text-muted">{t("body")}</p>
      </div>
    </section>
  );
}
