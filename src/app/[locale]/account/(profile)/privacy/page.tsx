import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { PrivacyPanels } from "@/features/account/components/privacy-panels";
import { getAccount } from "@/features/account/queries";
import { routing, type Locale } from "@/i18n/routing";
import { requireUser } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/privacy">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "account.meta",
  });
  return { title: t("privacy"), robots: { index: false, follow: false } };
}

/** Privacy and security — visibility switches, password and data download, account deletion request. */
export default async function PrivacyPage({ params }: PageProps<"/[locale]/account/privacy">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const viewer = await requireUser("/account/privacy");
  const [account, t] = await Promise.all([getAccount(viewer.id), getTranslations("account.privacyPage")]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-display-3xl leading-tight font-bold text-foreground">{t("title")}</h1>
        <p className="text-xs-1 leading-5 text-description">{t("subtitle")}</p>
      </header>
      <PrivacyPanels
        values={{
          showName: account.showName,
          profileVisible: account.profileVisible,
          allowContact: account.allowContact,
        }}
        deletionRequested={!!account.deletionRequestedAt}
      />
    </div>
  );
}
