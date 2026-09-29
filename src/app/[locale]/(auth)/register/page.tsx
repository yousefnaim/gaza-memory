import { getTranslations, setRequestLocale } from "next-intl/server";

import { AccountTypeLinks } from "@/features/auth/components/account-type";
import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { authMetadata } from "@/features/auth/metadata";
import { redirectIfSignedIn } from "@/features/auth/queries";
import type { Locale } from "@/i18n/routing";
import { safeNext } from "@/lib/safe-next";

export function generateMetadata({ params }: PageProps<"/[locale]/register">) {
  return authMetadata(params, "choose");
}

/** Step 1 of sign-up: pick the account type (Figma "اختر نوع الحساب"). */
export default async function RegisterPage({ params, searchParams }: PageProps<"/[locale]/register">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const next = safeNext((await searchParams).next, "") || undefined;
  await redirectIfSignedIn(next);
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
        <AccountTypeLinks next={next} />
      </AuthCard>
    </AuthShell>
  );
}
