import Image from "next/image";
import { useTranslations } from "next-intl";

/** Photo hero of "إضافة شهادة": the Gaza photo under the scrim with the title and lead; the stepper overlaps its bottom edge. */
export function ShareHero() {
  const t = useTranslations("share.hero");

  return (
    <section className="relative mx-4 mt-3.5 flex min-h-[420px] items-center overflow-hidden rounded-[32px] pb-16 lg:mx-[37px] lg:h-[432px] lg:min-h-0">
      <Image
        src="/testimonies/hero.jpg"
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) calc(100vw - 74px), 100vw"
        className="object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-hero-scrim ltr:-scale-x-100" />
      <div className="relative flex w-full flex-col items-start gap-2 px-6 py-12 lg:max-w-[900px] lg:ps-[62px]">
        <h1 className="text-display-3xl font-bold text-primary-foreground lg:text-display-5xl">{t("title")}</h1>
        <p className="max-w-[677px] text-base text-hero-subtle lg:text-display-lg">{t("subtitle")}</p>
      </div>
    </section>
  );
}
