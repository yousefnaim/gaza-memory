import { getTranslations, setRequestLocale } from "next-intl/server";

import { SiteFooter } from "@/components/layout/site-footer";
import { CtaBanner } from "@/components/shared/cta-banner";
import { AppHeader } from "@/features/auth/components/app-header";
import { AboutSection } from "@/features/home/components/about-section";
import { AudienceCards } from "@/features/home/components/audience-cards";
import { Faq } from "@/features/home/components/faq";
import { Hero } from "@/features/home/components/hero";
import { LatestStories } from "@/features/home/components/latest-stories";
import { Leaf } from "@/components/shared/leaf";
import { ShareTypes } from "@/features/home/components/share-types";
import { getLatestStories } from "@/features/home/queries";
import { STORIES_DEFAULT_LIMIT } from "@/features/home/schemas";
import { HomeCityMap } from "@/features/map/components/home-city-map";
import { getCityStats } from "@/features/map/queries";
import type { Locale } from "@/i18n/routing";

/** Landing page — Figma "الرئيسية" (node 106:11269), sections 95px apart on the cream page color. */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale); // validated by the [locale] layout

  const [stories, cities, t] = await Promise.all([
    getLatestStories({ category: "all", limit: STORIES_DEFAULT_LIMIT }),
    getCityStats(),
    getTranslations("home.cta"),
  ]);

  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col overflow-x-clip bg-page">
        <div className="flex flex-col gap-16 lg:gap-[95px]">
          <Hero />
          <div className="relative">
            <Leaf className="-end-8 -top-[81px]" />
            <AboutSection />
            <Leaf className="start-[19px] top-[525px]" />
          </div>
          <AudienceCards />
          <ShareTypes />
          <div className="relative">
            <Leaf className="-end-12 -top-[175px]" />
            <HomeCityMap cities={cities} />
          </div>
          <LatestStories stories={stories} />
          <Faq />
        </div>
        <div className="mt-[42px]">
          <CtaBanner title={t("title")} body={t("body")} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
