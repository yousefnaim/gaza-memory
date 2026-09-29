import { getTranslations, setRequestLocale } from "next-intl/server";

import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { ResetForm } from "@/features/auth/components/reset-form";
import { authMetadata } from "@/features/auth/metadata";
import { requireResetGrant } from "@/features/auth/queries";
import type { Locale } from "@/i18n/routing";

export function generateMetadata({ params }: PageProps<"/[locale]/reset-password">) {
  return authMetadata(params, "reset");
}

/** New password — only reachable with a valid one-time reset grant. */
export default async function ResetPasswordPage({ params }: PageProps<"/[locale]/reset-password">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  await requireResetGrant();
  const t = await getTranslations("auth.reset");

  return (
    <AuthShell header={<AppHeader />}>
      <AuthCard title={t("title")} subtitle={t("subtitle")} className="min-h-[520px] sm:min-h-[664px]">
        <ResetForm />
      </AuthCard>
    </AuthShell>
  );
}
