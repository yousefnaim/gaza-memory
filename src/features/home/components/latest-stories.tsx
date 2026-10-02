import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

import type { Story } from "../schemas";
import { accent } from "@/components/shared/section-heading";
import { StoriesBrowser } from "./stories-browser";

/** Figma "آخر القصص" (node 55:6188): white 1585 band, title + "view all", filter chips, five story cards. */
export function LatestStories({ stories }: { stories: Story[] }) {
  const t = useTranslations("home.stories");

  return (
    <section className="mx-auto flex w-full max-w-[1585px] flex-col gap-[22px] bg-card px-4 lg:px-[52px]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col items-start gap-1">
          <h2 className="text-display-2xl font-bold text-card-heading lg:text-display-4xl">
            {t.rich("title", { accent })}
          </h2>
          <p className="text-base text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button asChild variant="secondary" className="w-48 rounded-lg">
          <Link href="/testimonies">{t("viewAll")}</Link>
        </Button>
      </div>
      <StoriesBrowser initial={stories} />
    </section>
  );
}
