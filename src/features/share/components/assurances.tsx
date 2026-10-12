import { useTranslations } from "next-intl";

import { Icon, type IconName } from "@/components/icons/icon";

const ITEMS: { key: "privacy" | "review" | "archive"; icon: IconName }[] = [
  { key: "privacy", icon: "lock" },
  { key: "review", icon: "shield-done" },
  { key: "archive", icon: "folder" },
];

/** The reassurance strip under the form: privacy, review before publishing, safe keeping. */
export function Assurances() {
  const t = useTranslations("share.assurances");

  return (
    <ul className="grid gap-4 rounded-lg border border-card-border/70 bg-card p-5 shadow-card sm:grid-cols-3 sm:p-6">
      {ITEMS.map((item) => (
        <li key={item.key} className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-tag-subtle text-primary">
            <Icon name={item.icon} size={20} />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-xs-1 leading-[19.5px] font-bold text-foreground">{t(`${item.key}.title`)}</span>
            <span className="text-xs-2 leading-[15px] text-subtle-foreground">{t(`${item.key}.body`)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
