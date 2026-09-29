import { getTranslations, setRequestLocale } from "next-intl/server";

import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { OtpForm } from "@/features/auth/components/otp-form";
import { authMetadata } from "@/features/auth/metadata";
import { requireFlow } from "@/features/auth/queries";
import type { Locale } from "@/i18n/routing";

export function generateMetadata({ params }: PageProps<"/[locale]/verify-email">) {
  return authMetadata(params, "otp");
}

/** Email verification after sign-up (Figma "رمز التحقق"). The email lives in an httpOnly cookie, never the URL. */
export default async function VerifyEmailPage({ params }: PageProps<"/[locale]/verify-email">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const { cooldown } = await requireFlow("email-verification");
  const t = await getTranslations("auth.otp");

  return (
    <AuthShell header={<AppHeader />}>
      <AuthCard
        title={t("title")}
        subtitle={t("subtitle")}
        spacing="compact"
        className="min-h-[436px] sm:min-h-[572px]"
      >
        <OtpForm purpose="email-verification" initialCooldown={cooldown} />
      </AuthCard>
    </AuthShell>
  );
}
