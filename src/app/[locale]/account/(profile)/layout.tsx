import { getTranslations, setRequestLocale } from "next-intl/server";

import { SiteFooter } from "@/components/layout/site-footer";
import { CtaBanner } from "@/components/shared/cta-banner";
import { Leaf } from "@/components/shared/leaf";
import { AccountSidebar } from "@/features/account/components/account-sidebar";
import { AppHeader } from "@/features/auth/components/app-header";
import type { Locale } from "@/i18n/routing";
import { requireUser } from "@/lib/session";

/**
 * Shell of the account pages (profile, saved, privacy): header, the side card
 * with the three sections at the start edge, the page at its side, then the
 * call to share and the footer. Signed-in users only.
 */
export default async function AccountLayout({ children, params }: LayoutProps<"/[locale]/account">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const viewer = await requireUser("/account");
  const tCta = await getTranslations("home.cta");

  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col overflow-x-clip bg-page">
        <div className="relative mx-4 my-10 lg:mx-[37px] lg:px-8">
          <Leaf className="-start-8 top-[320px]" />
          <Leaf className="-end-12 top-[700px]" />
          <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
            <AccountSidebar name={viewer.name} />
            <div className="min-w-0">{children}</div>
          </div>
        </div>
        <CtaBanner title={tCta("title")} body={tCta("body")} />
      </main>
      <SiteFooter />
    </>
  );
}
