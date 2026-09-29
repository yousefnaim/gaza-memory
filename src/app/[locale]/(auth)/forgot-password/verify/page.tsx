import { getTranslations, setRequestLocale } from "next-intl/server";

import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { OtpForm } from "@/features/auth/components/otp-form";
import { authMetadata } from "@/features/auth/metadata";
import { requireFlow } from "@/features/auth/queries";
import type { Locale } from "@/i18n/routing";

export function generateMetadata({ params }: PageProps<"/[locale]/forgot-password/verify">) {
  return authMetadata(params, "otp");
}

/** Reset-password code (Figma "رمز التحقق"). Unknown emails get the same screen and the same "wrong code" answer. */
export default async function ForgotPasswordVerifyPage({ params }: PageProps<"/[locale]/forgot-password/verify">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const { cooldown } = await requireFlow("forget-password");
  const t = await getTranslations("auth.otp");

  return (
    <AuthShell header={<AppHeader />}>
      <AuthCard
        title={t("title")}
        subtitle={t("subtitle")}
        spacing="compact"
        className="min-h-[436px] sm:min-h-[572px]"
      >
        <OtpForm purpose="forget-password" initialCooldown={cooldown} />
      </AuthCard>
    </AuthShell>
  );
}
