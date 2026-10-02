import Image from "next/image";
import { useTranslations } from "next-intl";

import { accent, SectionHeading } from "@/components/shared/section-heading";

/**
 * Figma "Frame 23" (node 190:2123): "من نحن" title, then the copy (645) and a
 * framed photo (618×504) with a leaf on its corner, 218px apart.
 */
export function AboutIntro() {
  const t = useTranslations("about.intro");

  return (
    <section className="mx-auto flex w-full max-w-[1481px] flex-col items-center gap-12 px-4 xl:px-0">
      <SectionHeading>{t.rich("title", { accent })}</SectionHeading>
      <div className="flex w-full flex-col items-center gap-10 lg:flex-row lg:justify-between lg:gap-12">
        <div className="flex w-full max-w-[645px] flex-col items-start gap-[39px]">
          <h3 className="text-display-xl font-bold text-foreground lg:text-display-2xl">
            {t.rich("heading", { accent })}
          </h3>
          <div className="max-w-[624px] text-base font-medium text-muted-foreground lg:text-display-lg">
            <p>{t("p1")}</p>
            <p>{t("p2")}</p>
            <p>{t("p3")}</p>
          </div>
        </div>
        <div className="relative w-full max-w-[618px] shrink-0">
          <div className="relative aspect-[618/504] overflow-hidden rounded-lg border border-filter-border shadow-canvas">
            <Image
              src="/about/child.jpg"
              alt={t("imageAlt")}
              fill
              sizes="(min-width: 1024px) 618px, 100vw"
              className="object-cover"
            />
          </div>
          <Image
            src="/about/icons/leaf-corner.svg"
            alt=""
            width={80}
            height={80}
            className="pointer-events-none absolute -end-3 -top-3 size-14 lg:-end-6 lg:-top-6 lg:size-20"
          />
        </div>
      </div>
    </section>
  );
}
