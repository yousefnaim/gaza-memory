import Image from "next/image";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

import { accent, SectionHeading } from "@/components/shared/section-heading";

/** Figma "Frame 23" (node 154:11941): title, then copy (645) and photo (618×504) 218px apart. */
export function AboutSection() {
  const t = useTranslations("home.about");

  return (
    <section id="about" className="mx-auto flex w-full max-w-[1481px] flex-col items-center gap-12 px-4 xl:px-0">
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
          <Button asChild className="w-48 rounded-lg">
            <Link href="/about">{t("more")}</Link>
          </Button>
        </div>
        <div className="relative aspect-[618/504] w-full max-w-[618px] shrink-0 overflow-hidden rounded-lg">
          <Image
            src="/home/about.png"
            alt={t("imageAlt")}
            fill
            sizes="(min-width: 1024px) 618px, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
