import { useTranslations } from "next-intl";

import { Icon, type IconName } from "@/components/icons/icon";
import { iconly } from "@/components/icons/iconly";
import { Logo } from "@/components/shared/logo";

import { ShowcaseSection } from "./showcase-section";

const ICON_NAMES = Object.keys(iconly) as IconName[];

export function IconShowcase() {
  const t = useTranslations("designSystem");

  return (
    <>
      <ShowcaseSection id="icons" title={t("icons")} description={t("iconsCount", { count: ICON_NAMES.length })}>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10">
          {ICON_NAMES.map((name) => (
            <li
              key={name}
              className="flex flex-col items-center gap-2 rounded-md border p-3 text-center hover:border-ring hover:text-primary"
            >
              <Icon name={name} />
              <code className="text-xs-2 break-all text-muted-foreground" dir="ltr">
                {name}
              </code>
            </li>
          ))}
        </ul>
      </ShowcaseSection>

      <ShowcaseSection id="logo" title={t("logo")}>
        <div className="flex flex-wrap items-end gap-8">
          <Logo size={160} />
          <div className="rounded-lg bg-primary p-6">
            <Logo variant="mark" size={140} className="text-primary-foreground" />
          </div>
          <div className="rounded-lg border p-6">
            <Logo variant="mark" size={140} className="text-primary" />
          </div>
        </div>
      </ShowcaseSection>
    </>
  );
}
