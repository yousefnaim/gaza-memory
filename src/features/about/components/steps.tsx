import Image from "next/image";
import { useTranslations } from "next-intl";

import { accent } from "@/components/shared/section-heading";

// Figma "Steps Timeline / Cards" (node 193:3285), in reading order.
const STEPS = [
  { key: "share", icon: "step-share" },
  { key: "review", icon: "step-review" },
  { key: "organize", icon: "step-organize" },
  { key: "archive", icon: "step-archive" },
] as const;

/** "من شهادتك إلى الأرشيف... في أربع خطوات" (node 193:3277): header and four 282px step cards. */
export function Steps() {
  const t = useTranslations("about.steps");

  return (
    <section className="mx-auto flex w-full max-w-[1180px] flex-col items-center gap-14 px-4 xl:px-0">
      <header className="flex max-w-[576px] flex-col items-center gap-2 pt-1 text-center lg:max-w-none">
        <h2 className="text-display-2xl font-bold text-foreground lg:text-display-3xl">
          {t.rich("title", { accent })}
        </h2>
        <p className="text-base text-muted-foreground">{t("subtitle")}</p>
      </header>
      <ol className="grid w-full gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {STEPS.map((step, i) => (
          <li
            key={step.key}
            className="flex flex-col items-center rounded-lg border border-muted/70 bg-card p-[25px] text-center lg:min-h-[282px]"
          >
            <span className="mb-4 flex size-12 items-center justify-center rounded-sm border border-filter-border bg-primary shadow-raised">
              <Image src={`/about/icons/${step.icon}.svg`} alt="" width={20} height={20} />
            </span>
            <span dir="ltr" className="mb-1 text-[12px] leading-4 font-bold text-pager-muted tabular">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mb-2 text-display-lg font-bold text-foreground">{t(`${step.key}.title`)}</h3>
            <p className="max-w-[230px] text-xs-1 leading-[19.5px] text-muted-foreground">{t(`${step.key}.body`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
