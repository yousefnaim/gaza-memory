import Image from "next/image";
import { useFormatter, useNow, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import type { Story, StoryCategory } from "../schemas";

const BADGE: Record<StoryCategory, string> = {
  field: "bg-primary",
  environment: "bg-primary",
  urgent: "bg-urgent",
  humanitarian: "bg-humanitarian",
};

const MINUTE_MS = 60 * 1000;

/** "منذ ساعتين", "منذ 5 ساعات", "منذ يومين" — Figma keeps Latin digits here. */
function useTimeAgo(iso: string) {
  const t = useTranslations("home.stories.ago");
  const now = useNow();
  const minutes = Math.max(0, Math.round((now.getTime() - Date.parse(iso)) / MINUTE_MS));
  const unit = minutes < 60 ? "minutes" : minutes < 60 * 24 ? "hours" : "days";
  const count = unit === "minutes" ? minutes : unit === "hours" ? Math.round(minutes / 60) : Math.round(minutes / 1440);
  return minutes < 1 ? t("now") : t(unit, { count, n: String(count) });
}

/** Figma "بطاقة قصة" (node 55:6196): 160px photo with a category pill, then meta, title, excerpt, actions. */
export function StoryCard({ story }: { story: Story }) {
  const t = useTranslations("home.stories");
  const tPlaces = useTranslations("home.places");
  const format = useFormatter();
  const ago = useTimeAgo(story.publishedAt);
  const urgent = story.category === "urgent";

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-card-border bg-card shadow-card">
      <div className="relative h-40 w-full">
        <Image
          src={story.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 284px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
        <span
          className={`absolute start-2.5 top-2.5 rounded-full px-2.5 py-1 text-xs-2 leading-[21px] font-bold text-primary-foreground ${BADGE[story.category]}`}
        >
          {t(`categories.${story.category}`)}
        </span>
      </div>
      <div className="flex flex-col gap-2 p-3.5">
        <div className="flex items-center justify-between text-xs-2 leading-[21px]">
          <span className="flex items-center gap-1 text-meta">
            <Image src="/home/icons/location.svg" alt="" width={12} height={12} />
            {tPlaces(story.place)}
          </span>
          <span className={`flex items-center gap-1 ${urgent ? "text-urgent" : "text-live"}`}>
            <time dateTime={story.publishedAt}>{ago}</time>
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
          </span>
        </div>
        <h3 className="line-clamp-1 text-[14px] leading-[30px] font-bold text-card-heading">{story.title}</h3>
        <p className="line-clamp-2 h-[30px] text-xs-2 leading-[15px] text-meta">{story.excerpt}</p>
        <div className="flex items-center justify-between">
          <span className="text-xs-2 leading-[21px] text-meta-subtle">
            {t("views", { count: format.number(story.views) })}
          </span>
          <Link
            href={`/testimonies/${story.id}`}
            className="rounded-sm text-xs-1 leading-[19.5px] font-bold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t("read")}
            <span className="sr-only">: {story.title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
