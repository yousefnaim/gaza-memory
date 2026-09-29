import { getTranslations, setRequestLocale } from "next-intl/server";

import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { authMetadata } from "@/features/auth/metadata";
import { redirectIfSignedIn } from "@/features/auth/queries";
import type { Locale } from "@/i18n/routing";
import { googleEnabled } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";

export function generateMetadata({ params }: PageProps<"/[locale]/login">) {
  return authMetadata(params, "login");
}

export default async function LoginPage({ params, searchParams }: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const query = await searchParams;
  const next = safeNext(query.next, "") || undefined;
  await redirectIfSignedIn(next);
  const t = await getTranslations("auth.login");

  return (
    <AuthShell header={<AppHeader />}>
      <AuthCard title={t("title")} subtitle={t("subtitle")} className="min-h-[690px] sm:min-h-[822px]">
        <LoginForm next={next} googleEnabled={googleEnabled()} googleError={query.error === "google"} />
      </AuthCard>
    </AuthShell>
  );
}
