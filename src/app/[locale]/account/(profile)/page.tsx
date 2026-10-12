import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ProfileView } from "@/features/account/components/profile-view";
import { getAccount } from "@/features/account/queries";
import { routing, type Locale } from "@/i18n/routing";
import { requireUser } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/[locale]/account">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "account.meta",
  });
  return { title: t("profile"), robots: { index: false, follow: false } };
}

/** Profile — the identity card and the basic information, editable in place. */
export default async function ProfilePage({ params }: PageProps<"/[locale]/account">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const viewer = await requireUser("/account");
  const account = await getAccount(viewer.id);

  return (
    <ProfileView
      profile={{
        name: account.name,
        email: account.email,
        phone: account.phone,
        location: account.location,
        bio: account.bio,
        createdAt: account.createdAt.toISOString(),
      }}
      stats={{ testimonies: 0, saved: account.savedCount }}
    />
  );
}
