import { getTranslations, setRequestLocale } from "next-intl/server";

import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { JournalistForm } from "@/features/auth/components/journalist-form";
import { authMetadata } from "@/features/auth/metadata";
import { redirectIfSignedIn } from "@/features/auth/queries";
import type { Locale } from "@/i18n/routing";
import { safeNext } from "@/lib/safe-next";

export function generateMetadata({ params }: PageProps<"/[locale]/register/journalist">) {
  return authMetadata(params, "register");
}

export default async function RegisterJournalistPage({
  params,
  searchParams,
}: PageProps<"/[locale]/register/journalist">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const next = safeNext((await searchParams).next, "") || undefined;
  await redirectIfSignedIn(next);
  const t = await getTranslations("auth.register");

  return (
    <AuthShell header={<AppHeader />} wide>
      <AuthCard
        title={t("title")}
        subtitle={t("journalistSubtitle")}
        spacing="wide"
        wide
        className="min-h-[919px] sm:min-h-[840px]"
      >
        <JournalistForm mode="register" next={next} />
      </AuthCard>
    </AuthShell>
  );
}
