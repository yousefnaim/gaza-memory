"use client";

import { useTranslations } from "next-intl";

import { Icon, type IconName } from "@/components/icons/icon";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { key: "profile", href: "/account", icon: "profile" },
  { key: "saved", href: "/account/saved", icon: "bookmark" },
  { key: "privacy", href: "/account/privacy", icon: "shield-done" },
] as const satisfies readonly { key: string; href: string; icon: IconName }[];

/**
 * Side card of the account pages: the initial disc and name, the three
 * sections (current one highlighted in light green), and the green
 * "كل شهادة تحفظ جزءاً من الذاكرة" call to share.
 */
export function AccountSidebar({ name }: { name: string }) {
  const t = useTranslations("account");
  const pathname = usePathname();

  return (
    <aside className="flex flex-col gap-4 rounded-lg border border-card-border/70 bg-card p-5 shadow-card">
      <div className="flex flex-col items-center gap-3 pt-2">
        <span
          aria-hidden
          className="flex size-14 items-center justify-center rounded-full bg-solid-action text-display-lg font-bold text-primary-foreground"
        >
          {[...name][0]}
        </span>
        <p className="text-xs-1 leading-[19.5px] font-bold text-foreground">{name}</p>
      </div>

      <nav aria-label={t("nav.label")} className="flex flex-col gap-1 border-t border-hairline pt-4">
        {ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-xs-1 leading-[19.5px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                active
                  ? "bg-segment-active font-bold text-primary"
                  : "text-muted-foreground hover:bg-chip hover:text-foreground",
              )}
            >
              <Icon name={item.icon} size={18} />
              <span className="flex-1">{t(`nav.${item.key}`)}</span>
              <Icon name="arrow-left-2" size={14} className="opacity-60" />
            </Link>
          );
        })}
      </nav>

      <Link
        href="/share"
        className="relative isolate flex flex-col items-end gap-1 overflow-hidden rounded-lg bg-cta p-5 text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span aria-hidden className="absolute inset-0 -z-10 bg-cta-gradient opacity-90" />
        <Icon name="heart" size={16} className="self-end text-marker-ok" />
        <span className="self-end text-xs-1 leading-[19.5px] font-bold">{t("promo.title")}</span>
        <span className="self-end text-xs-2 text-cta-muted">{t("promo.cta")}</span>
      </Link>
    </aside>
  );
}
