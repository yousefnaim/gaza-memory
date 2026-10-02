import { useTranslations } from "next-intl";

import { ShareTypeCards } from "@/components/shared/share-type-cards";

import { SectionHeading } from "@/components/shared/section-heading";

/** Figma "محتوى المشاركة" (node 55:6474): white 1440 band with four 410px share-type cards. */
export function ShareTypes() {
  const t = useTranslations("home.share");

  return (
    <section className="mx-auto w-full max-w-[1440px] bg-card px-4 pt-4 pb-6 lg:px-12">
      <div className="flex flex-col items-center gap-0.5">
        <SectionHeading>{t("title")}</SectionHeading>
        <p className="text-center text-base text-muted-foreground">{t("subtitle")}</p>
      </div>
      <ShareTypeCards
        className="mt-8 gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
        radius="rounded-lg"
        sizes="(min-width: 1280px) 302px, (min-width: 640px) 50vw, 100vw"
      />
    </section>
  );
}
