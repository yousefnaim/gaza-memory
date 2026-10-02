import Image from "next/image";
import { useTranslations } from "next-intl";

const POINTS = ["preserve", "context", "organize", "privacy", "access"] as const;

/**
 * Figma "WhyFoundedSection" (node 193:3232): dark green band, copy and a
 * checklist on a 7/12 column, the minaret photo on the other 5/12.
 */
export function WhyFounded() {
  const t = useTranslations("about.why");

  return (
    <section className="bg-why px-4 py-16 lg:px-[88px] lg:py-20">
      <div className="mx-auto grid max-w-[1568px] items-center gap-10 lg:h-[386px] lg:grid-cols-12">
        <div className="flex flex-col items-start gap-4 lg:col-span-7">
          <span className="rounded-full border border-primary-foreground/10 bg-primary-foreground/10 px-[13px] py-[5px] text-xs-1 leading-[19.5px] font-medium text-quote-accent">
            {t("badge")}
          </span>
          <h2 className="text-display-2xl font-bold whitespace-pre-line text-primary-foreground lg:text-display-3xl">
            {t("title")}
          </h2>
          <p className="max-w-[620px] text-base text-cta-muted">{t("body")}</p>
          <ul className="flex flex-col gap-3.5 pt-4">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3 text-xs-1 leading-[19.5px] text-primary-foreground">
                <span
                  aria-hidden
                  className="flex size-5 shrink-0 items-center justify-center rounded-full bg-why-check text-[11px]"
                >
                  ✓
                </span>
                {t(`points.${point}`)}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative h-[280px] overflow-hidden rounded-lg border border-why-image-border shadow-popover sm:h-[386px] lg:col-span-5">
          <Image
            src="/about/minaret.jpg"
            alt={t("imageAlt")}
            fill
            sizes="(min-width: 1024px) 630px, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
