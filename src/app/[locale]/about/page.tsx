import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SiteFooter } from "@/components/layout/site-footer";
import { CtaBanner } from "@/components/shared/cta-banner";
import { Leaf } from "@/components/shared/leaf";
import { PageHero } from "@/components/shared/page-hero";
import { AboutIntro } from "@/features/about/components/about-intro";
import { Audiences } from "@/features/about/components/audiences";
import { ShareSection } from "@/features/about/components/share-section";
import { Steps } from "@/features/about/components/steps";
import { QuoteRibbon, VisionMission } from "@/features/about/components/vision-mission";
import { WhyFounded } from "@/features/about/components/why-founded";
import { AppHeader } from "@/features/auth/components/app-header";
import { routing, type Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "about.meta",
  });
  return { title: t("title"), description: t("description") };
}

/** About page — Figma "من نحن" (node 190:2051), vertical rhythm measured from the frame. */
export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale); // validated by the [locale] layout
  const [t, tCta] = await Promise.all([getTranslations("about.hero"), getTranslations("home.cta")]);

  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col overflow-x-clip bg-page">
        <PageHero
          title={t("title")}
          subtitle={t("subtitle")}
          className="rounded-lg lg:h-[432px]"
          subtitleClassName="text-hero-subtle"
        />
        <div className="relative mt-16 lg:mt-[52px]">
          <Leaf className="-end-8 top-[155px]" />
          <AboutIntro />
        </div>
        <div className="relative mt-16 flex flex-col gap-16 lg:mt-[63px] lg:gap-[63px]">
          <Leaf className="start-[19px] top-[72px]" />
          <VisionMission />
          <QuoteRibbon />
        </div>
        <div className="mt-16 lg:mt-[122px]">
          <Steps />
        </div>
        <div className="relative mt-16 lg:mt-[83px]">
          <Leaf className="-end-12 -top-[92px]" />
          <ShareSection />
        </div>
        {/* Figma overlaps these bands slightly onto the section above. */}
        <div className="lg:-mt-3">
          <WhyFounded />
        </div>
        <div className="lg:-mt-[9px]">
          <Audiences />
        </div>
        <div className="mt-16 lg:mt-[77px]">
          <CtaBanner title={tCta("title")} body={tCta("body")} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
