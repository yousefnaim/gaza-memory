import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import type { Testimony } from "../schemas";
import { BookmarkButton } from "./bookmark-button";

/**
 * Testimonies page card (Figma "Article - Card", nodes 207:10815…): 176px
 * photo with the bookmark disc (and a PRESS tag for journalist reports), then
 * title, three-line excerpt, date and place, and the read / watch link.
 */
export function CatalogCard({ testimony, signedIn }: { testimony: Testimony; signedIn: boolean }) {
  const t = useTranslations("testimonies");
  const format = useFormatter();
  const watch = testimony.type === "video";

  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border border-testimony-border bg-card shadow-xs">
      <div className="relative h-44 w-full">
        <Image
          src={testimony.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw"
          className="object-cover"
        />
        {testimony.fromJournalist && (
          <span className="absolute start-2 bottom-2 rounded-xs bg-foreground/80 px-2 py-0.5 text-xs-2 tracking-[1px] text-primary-foreground">
            {t("catalog.press")}
          </span>
        )}
        <BookmarkButton
          testimonyId={testimony.id}
          signedIn={signedIn}
          saved={testimony.bookmarked}
          next="/testimonies"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 px-4 pt-4 pb-7">
        <h3 className="line-clamp-1 text-xs-1 leading-[19.5px] font-bold text-foreground">{testimony.title}</h3>
        <p className="line-clamp-3 h-[58.5px] text-xs-1 leading-[19.5px] text-subtle-foreground">{testimony.excerpt}</p>
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-center justify-between border-b border-hairline pb-[13px] text-xs-2 text-hint">
          <span className="flex items-center gap-1.5">
            <Image src="/testimonies/icons/card-date.svg" alt="" width={10} height={11} />
            <time dateTime={testimony.occurredAt}>
              {format.dateTime(new Date(testimony.occurredAt), {
                day: "numeric",
                month: "long",
                year: "numeric",
                numberingSystem: "latn",
              })}
            </time>
          </span>
          <span className="flex items-center gap-1.5">
            <Image src="/testimonies/icons/card-place.svg" alt="" width={8} height={11} />
            {t(`places.${testimony.place}`)}
          </span>
        </div>
      </div>

      <Link
        href={`/testimonies/${testimony.id}`}
        className="flex items-center justify-center gap-2 pb-4 text-xs-1 leading-[19.5px] font-bold text-primary outline-none after:absolute after:inset-0 hover:underline focus-visible:underline"
      >
        <Image src="/testimonies/icons/card-arrow.svg" alt="" width={9} height={8} className="ltr:-scale-x-100" />
        {watch ? t("catalog.watch") : t("read")}
        <span className="sr-only">: {testimony.title}</span>
      </Link>
    </article>
  );
}
