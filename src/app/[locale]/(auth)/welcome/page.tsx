import { getTranslations, setRequestLocale } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { AppHeader } from "@/features/auth/components/app-header";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { FooterLink, SuccessMark } from "@/features/auth/components/parts";
import { authMetadata } from "@/features/auth/metadata";
import { Link, redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { safeNext } from "@/lib/safe-next";
import { getViewer } from "@/lib/session";

export function generateMetadata({ params }: PageProps<"/[locale]/welcome">) {
  return authMetadata(params, "welcome");
}

/** Figma "تم بنجاح" (desktop 99:9825, mobile 46:5764). */
export default async function WelcomePage({ params, searchParams }: PageProps<"/[locale]/welcome">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const query = await searchParams;
  const afterReset = query.reason === "reset";
  const next = safeNext(query.next);

  const viewer = await getViewer();
  if (!afterReset && !viewer) return redirect({ href: "/login", locale: locale as Locale });
  if (viewer?.role === null) return redirect({ href: "/onboarding", locale: locale as Locale });

  const t = await getTranslations("auth");
  const pending = viewer?.role === "JOURNALIST" && viewer.journalistStatus === "PENDING";
  const subtitle = afterReset ? (
    t("welcome.resetSubtitle")
  ) : (
    <>
      {t("welcome.subtitle")}
      {pending && <span className="mt-2 block text-primary">{t("welcome.pending")}</span>}
    </>
  );

  return (
    <AuthShell header={<AppHeader />}>
      <AuthCard
        title={t("welcome.title")}
        subtitle={subtitle}
        spacing="compact"
        className="min-h-[441px] sm:min-h-[572px]"
      >
        <div className="flex w-full flex-col items-center gap-12">
          <SuccessMark />
          <div className="flex w-full flex-col items-center gap-6 sm:max-w-[485px]">
            <Button asChild className="w-full">
              <Link href={afterReset ? "/login" : next}>{t("welcome.goToPlatform")}</Link>
            </Button>
            <FooterLink linkText={t("backToLogin")} href="/login" />
          </div>
        </div>
      </AuthCard>
    </AuthShell>
  );
}
