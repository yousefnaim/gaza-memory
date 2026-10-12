import { useTranslations } from "next-intl";

import { Icon, type IconName } from "@/components/icons/icon";

const POINTS: IconName[] = ["lock", "show", "shield-done"];

/**
 * Aside of step 3 — "قرارك أولاً": the deep-green card with the step counter,
 * the title and blurb and three reassurance points, and a "تحتاج مساعدة؟"
 * note under it.
 */
export function PrivacyAside({ total }: { total: number }) {
  const t = useTranslations("share.privacy.aside");
  const points = t.raw("points") as string[];

  return (
    <aside className="flex flex-col gap-3">
      <div className="relative isolate flex flex-col gap-4 overflow-hidden rounded-lg bg-cta p-6 text-primary-foreground shadow-card">
        <div aria-hidden className="absolute inset-0 -z-10 bg-cta-gradient opacity-90" />
        <span className="flex size-10 items-center justify-center rounded-full bg-primary-foreground/10">
          <Icon name="upload" size={20} />
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-xs-2 text-cta-muted tabular">{t("stepOf", { current: 3, total })}</p>
          <h2 className="text-display-lg leading-[30px] font-bold">{t("title")}</h2>
          <p className="text-xs-1 leading-[19.5px] text-cta-muted">{t("body")}</p>
        </div>
        <ul className="flex flex-col gap-3 border-t border-primary-foreground/15 pt-4">
          {points.map((point, index) => (
            <li key={point} className="flex items-center gap-2 text-xs-1 leading-[19.5px]">
              <Icon name={POINTS[index] ?? "lock"} size={16} className="shrink-0 text-marker-ok" />
              {point}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning-subtle p-4">
        <Icon name="heart" size={18} className="mt-0.5 shrink-0 text-featured" />
        <div className="flex flex-col gap-0.5">
          <p className="text-xs-1 leading-[19.5px] font-bold text-foreground">{t("helpTitle")}</p>
          <p className="text-xs-2 leading-[15px] text-muted-foreground">{t("helpBody")}</p>
        </div>
      </div>
    </aside>
  );
}
