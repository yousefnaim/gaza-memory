import { useTranslations } from "next-intl";

import { Icon } from "@/components/icons/icon";
import { AccountMenu } from "@/components/layout/account-menu";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLink } from "@/components/layout/nav-link";
import { BrandLockup } from "@/components/shared/brand-lockup";
import { LanguageToggle } from "@/components/shared/language-toggle";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type HeaderViewer = { name: string; isJournalist: boolean } | null;

export const NAV_ITEMS = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "testimonies", href: "/testimonies" },
  { key: "map", href: "/map" },
  { key: "contact", href: "/contact" },
] as const;

type SiteHeaderProps = {
  viewer: HeaderViewer;
  /** Server Action that signs the user out (passed in by the route). */
  signOutAction: () => Promise<void>;
  className?: string;
};

/**
 * Figma "Frame 13" (node 99:9207): 80px, 50px inline padding, hairline
 * bottom border. Start: logo lockup then nav (14px, gap 32). End: En switch,
 * register (secondary) and sign-in (primary), both 145×36. Below 1280px the
 * nav collapses into a menu sheet.
 */
export function SiteHeader({ viewer, signOutAction, className }: SiteHeaderProps) {
  const t = useTranslations("nav");
  const tAccount = useTranslations("account.nav");

  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-16 w-full items-center justify-between gap-4 border-b border-muted bg-background px-4 sm:px-6 lg:h-20 xl:px-12.5",
        className,
      )}
    >
      <div className="flex min-w-0 items-center xl:w-[853px] xl:justify-between">
        <BrandLockup />
        <nav aria-label={t("label")} className="hidden items-center gap-8 xl:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.key} href={item.href}>
              {t(item.key)}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <LanguageToggle />
        {viewer ? (
          <>
            <Button
              asChild
              className="hidden h-9 gap-2 px-4 text-xs-1 text-primary-foreground hover:text-primary-foreground sm:inline-flex"
            >
              <Link href="/share">
                {t("addTestimony")}
                <Icon name="plus" size={16} />
              </Link>
            </Button>
            <AccountMenu
              name={viewer.name}
              isJournalist={viewer.isJournalist}
              signOutAction={signOutAction}
              labels={{
                account: t("account"),
                application: t("application"),
                signOut: t("signOut"),
                profile: tAccount("profile"),
                saved: tAccount("saved"),
                privacy: tAccount("privacy"),
              }}
            />
          </>
        ) : (
          <div className="hidden items-center gap-4 sm:flex">
            <Button asChild variant="secondary" className="h-9 w-[145px] px-2.5">
              <Link href="/register">{t("register")}</Link>
            </Button>
            <Button asChild className="h-9 w-[145px] px-2.5">
              <Link href="/login">{t("login")}</Link>
            </Button>
          </div>
        )}
        <MobileNav
          signedIn={!!viewer}
          labels={{
            menu: t("menu"),
            close: t("close"),
            login: t("login"),
            register: t("register"),
            items: NAV_ITEMS.map((item) => ({ href: item.href, label: t(item.key) })),
          }}
        />
      </div>
    </header>
  );
}
