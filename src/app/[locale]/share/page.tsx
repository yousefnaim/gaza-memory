import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SiteFooter } from "@/components/layout/site-footer";
import { CtaBanner } from "@/components/shared/cta-banner";
import { Leaf } from "@/components/shared/leaf";
import { AppHeader } from "@/features/auth/components/app-header";
import { Assurances } from "@/features/share/components/assurances";
import { ContextAside } from "@/features/share/components/context-aside";
import { PrivacyAside } from "@/features/share/components/privacy-aside";
import { ShareAside } from "@/features/share/components/share-aside";
import { ShareHero } from "@/features/share/components/share-hero";
import { ShareWizard } from "@/features/share/components/share-wizard";
import { SHARE_KINDS } from "@/features/share/kinds";
import { SHARE_STEPS, type ShareStep } from "@/features/share/components/stepper";
import { routing, type Locale } from "@/i18n/routing";
import { requireUser } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/[locale]/share">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "share.meta",
  });
  return { title: t("title"), description: t("description"), robots: { index: false, follow: false } };
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/**
 * "إضافة شهادة" — Figma step 1, "ماذا تريد أن تشاركه؟": hero with the stepper,
 * the kind picker, the "قبل أن تبدأ" aside and the reassurance strip. Only
 * signed-in users get here; guests are sent to sign in and come back.
 */
export default async function SharePage({ params, searchParams }: PageProps<"/[locale]/share">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale); // validated by the [locale] layout
  await requireUser("/share");

  const raw = await searchParams;
  const kind = SHARE_KINDS.find((option) => option.key === first(raw.type))?.key ?? null;
  const step = SHARE_STEPS.find((value) => value === first(raw.step)) ?? "type";
  // Later steps need a kind; without one, start over.
  const current: ShareStep = kind ? step : "type";

  const tCta = await getTranslations("home.cta");

  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col overflow-x-clip bg-page">
        <ShareHero />
        <div className="relative mx-4 pb-12 lg:mx-[37px] lg:px-8">
          <Leaf className="-start-8 top-[207px]" />
          <Leaf className="-end-12 top-[500px]" />
          <ShareWizard
            initialKind={kind}
            initialStep={current}
            aside={<ShareAside />}
            detailsAside={<ContextAside total={SHARE_STEPS.length} />}
            privacyAside={<PrivacyAside total={SHARE_STEPS.length} />}
          />
          <div className="mt-6">
            <Assurances />
          </div>
        </div>
        <div className="mt-8">
          <CtaBanner title={tCta("title")} body={tCta("body")} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
