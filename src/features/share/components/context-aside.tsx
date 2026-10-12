import Image from "next/image";
import { useTranslations } from "next-intl";

import { Icon } from "@/components/icons/icon";

/**
 * Aside of step 2 — "احفظ السياق": the same deep-green card as step 1 with
 * three tips on details, and a small privacy note under it.
 */
export function ContextAside({ total }: { total: number }) {
  const t = useTranslations("share.details");
  const tips = t.raw("aside.tips") as string[];

  return (
    <aside className="flex flex-col gap-3">
      <div className="relative isolate flex flex-col gap-4 overflow-hidden rounded-lg bg-cta p-6 text-primary-foreground shadow-card">
        <div aria-hidden className="absolute inset-0 -z-10 bg-cta-gradient opacity-90" />
        <span className="flex size-10 items-center justify-center rounded-full bg-primary-foreground/10">
          <Image src="/home/icons/sprout.svg" alt="" width={20} height={20} />
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-xs-2 text-cta-muted tabular">{t("aside.stepOf", { current: 2, total })}</p>
          <h2 className="text-display-lg leading-[30px] font-bold">{t("aside.title")}</h2>
          <p className="text-xs-1 leading-[19.5px] text-cta-muted">{t("aside.body")}</p>
        </div>
        <ul className="flex flex-col gap-3 border-t border-primary-foreground/15 pt-4">
          {tips.map((tip) => (
            <li key={tip} className="flex items-start gap-2 text-xs-1 leading-[19.5px]">
              <span
                aria-hidden
                className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-marker-ok text-cta"
              >
                <svg viewBox="0 0 12 9" width="8" height="6" fill="none">
                  <path
                    d="M1 4.5 4.2 7.5 11 1"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning-subtle p-4">
        <Icon name="heart" size={18} className="mt-0.5 shrink-0 text-featured" />
        <div className="flex flex-col gap-0.5">
          <p className="text-xs-1 leading-[19.5px] font-bold text-foreground">{t("aside.helpTitle")}</p>
          <p className="text-xs-2 leading-[15px] text-muted-foreground">{t("aside.helpBody")}</p>
        </div>
      </div>
    </aside>
  );
}
