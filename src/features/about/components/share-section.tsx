import Image from "next/image";
import { useTranslations } from "next-intl";

import { SectionHeading } from "@/components/shared/section-heading";
import { ShareTypeCards } from "@/components/shared/share-type-cards";

const TIPS = [
  { key: "share", icon: "badge-check" },
  { key: "safety", icon: "shield-check" },
  { key: "privacy", icon: "lock" },
  { key: "details", icon: "list-checks" },
] as const;

/**
 * Figma "Frame 36" (node 192:3150): "شارك شهادتك عن غزة" header, then a white
 * 1440 band with the four share-type cards and the "نصائح قبل المشاركة" panel.
 */
export function ShareSection() {
  const t = useTranslations("about.share");

  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <div className="flex flex-col items-center gap-0.5 px-4">
        <SectionHeading size="md">{t("title")}</SectionHeading>
        <p className="text-center text-base text-muted-foreground">{t("subtitle")}</p>
      </div>
      <div className="flex flex-col gap-7 bg-card px-4 pt-4 pb-6 lg:flex-row lg:px-12">
        <ShareTypeCards
          className="flex-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
          radius="rounded-2xl"
          sizes="(min-width: 1280px) 216px, (min-width: 640px) 50vw, 100vw"
        />
        <aside aria-labelledby="tips-title" className="flex flex-col gap-3 lg:h-[510px] lg:w-[316px] lg:shrink-0">
          <h3 id="tips-title" className="flex items-center gap-2 text-display-lg font-bold text-card-heading">
            <Image src="/about/icons/lightbulb.svg" alt="" width={21} height={21} />
            {t("tips.title")}
          </h3>
          <ul className="flex flex-col gap-0.5 rounded-md border border-card-border/40 bg-card p-2.5">
            {TIPS.map((tip) => (
              <li key={tip.key} className="flex items-start gap-2.5 px-2 py-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted/40">
                  <Image src={`/about/icons/${tip.icon}.svg`} alt="" width={16} height={16} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-xs-1 leading-[19.5px] font-bold text-card-heading">
                    {t(`tips.${tip.key}.title`)}
                  </span>
                  <span className="text-xs-2 text-meta">{t(`tips.${tip.key}.body`)}</span>
                </span>
              </li>
            ))}
            <li className="flex items-center gap-2.5 rounded-lg bg-secondary px-2.5 py-[11px]">
              <Image src="/about/icons/circle-check.svg" alt="" width={19} height={19} />
              <span className="flex flex-col gap-0.5">
                <span className="text-xs-1 leading-[19.5px] font-bold text-foreground">
                  {t("tips.responsibility.title")}
                </span>
                <span className="text-xs-2 text-muted-foreground">{t("tips.responsibility.body")}</span>
              </span>
            </li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
