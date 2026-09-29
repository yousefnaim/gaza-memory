import { getTranslations, setRequestLocale } from "next-intl/server";

import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { RegisterWitnessForm } from "@/features/auth/components/register-witness-form";
import { authMetadata } from "@/features/auth/metadata";
import { redirectIfSignedIn } from "@/features/auth/queries";
import type { Locale } from "@/i18n/routing";
import { safeNext } from "@/lib/safe-next";

export function generateMetadata({ params }: PageProps<"/[locale]/register/witness">) {
  return authMetadata(params, "register");
}

export default async function RegisterWitnessPage({ params, searchParams }: PageProps<"/[locale]/register/witness">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const next = safeNext((await searchParams).next, "") || undefined;
  await redirectIfSignedIn(next);
  const t = await getTranslations("auth.register");

  return (
    <AuthShell header={<AppHeader />}>
      <AuthCard title={t("title")} subtitle={t("subtitle")} className="min-h-[615px] sm:min-h-[748px]">
        <RegisterWitnessForm next={next} />
      </AuthCard>
    </AuthShell>
  );
}
