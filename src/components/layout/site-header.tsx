import { useTranslations } from "next-intl";

import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { Logo } from "@/components/shared/logo";
import { Link } from "@/i18n/navigation";

export function SiteHeader() {
  const t = useTranslations("app");

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-3 font-bold">
          <Logo size={40} label="" />
          <span className="text-display-lg">{t("name")}</span>
        </Link>
        <LocaleSwitcher />
      </div>
    </header>
  );
}
