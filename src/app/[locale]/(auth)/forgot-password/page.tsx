import { getTranslations, setRequestLocale } from "next-intl/server";

import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { ForgotForm } from "@/features/auth/components/forgot-form";
import { authMetadata } from "@/features/auth/metadata";
import type { Locale } from "@/i18n/routing";

export function generateMetadata({ params }: PageProps<"/[locale]/forgot-password">) {
  return authMetadata(params, "forgot");
}

export default async function ForgotPasswordPage({ params }: PageProps<"/[locale]/forgot-password">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("auth.forgot");

  return (
    <AuthShell header={<AppHeader />}>
      <AuthCard title={t("title")} subtitle={t("subtitle")} className="min-h-[436px] sm:min-h-[572px]">
        <ForgotForm />
      </AuthCard>
    </AuthShell>
  );
}
