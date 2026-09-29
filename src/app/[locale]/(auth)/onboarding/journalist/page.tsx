import { getTranslations, setRequestLocale } from "next-intl/server";

import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { JournalistForm } from "@/features/auth/components/journalist-form";
import { authMetadata } from "@/features/auth/metadata";
import type { Locale } from "@/i18n/routing";
import { safeNext } from "@/lib/safe-next";
import { requireOnboarding } from "@/lib/session";

export function generateMetadata({ params }: PageProps<"/[locale]/onboarding/journalist">) {
  return authMetadata(params, "onboarding");
}

/** Google journalist onboarding: the journalist form without email/password; name prefilled from Google, editable. */
export default async function OnboardingJournalistPage({
  params,
  searchParams,
}: PageProps<"/[locale]/onboarding/journalist">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const viewer = await requireOnboarding();
  const next = safeNext((await searchParams).next, "") || undefined;
  const t = await getTranslations("auth");

  return (
    <AuthShell header={<AppHeader />} wide>
      <AuthCard
        title={t("register.title")}
        subtitle={t("onboarding.journalistSubtitle")}
        spacing="wide"
        wide
        className="min-h-[700px] sm:min-h-[680px]"
      >
        <JournalistForm mode="onboarding" next={next} defaults={{ name: viewer.name }} />
      </AuthCard>
    </AuthShell>
  );
}
