import { getTranslations, setRequestLocale } from "next-intl/server";

import { AccountTypeOnboarding } from "@/features/auth/components/account-type";
import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { authMetadata } from "@/features/auth/metadata";
import type { Locale } from "@/i18n/routing";
import { safeNext } from "@/lib/safe-next";
import { requireOnboarding } from "@/lib/session";

export function generateMetadata({ params }: PageProps<"/[locale]/onboarding">) {
  return authMetadata(params, "choose");
}

/** Google sign-ups land here to pick an account type (same design as "اختر نوع الحساب"). */
export default async function OnboardingPage({ params, searchParams }: PageProps<"/[locale]/onboarding">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  await requireOnboarding();
  const next = safeNext((await searchParams).next, "") || undefined;
  const t = await getTranslations("auth.choose");

  return (
    <AuthShell header={<AppHeader />}>
      <AuthCard
        title={t("title")}
        subtitle={t("subtitle")}
        spacing="choose"
        titleClassName="sm:text-display-2xl sm:leading-[46.5px]"
        className="min-h-[604px] sm:min-h-[572px]"
      >
        <AccountTypeOnboarding next={next} />
      </AuthCard>
    </AuthShell>
  );
}
