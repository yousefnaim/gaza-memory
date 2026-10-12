import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";

import type { Testimony } from "../schemas";

/**
 * Header under the video (Figma "Frame 15", node 209:13143): title (39px
 * bold), lead paragraph (20px), then the meta row with the type tag, place,
 * date and author (10px medium, 16px icons, gap 16, top padding 18).
 */
export function VideoHeader({ testimony }: { testimony: Testimony }) {
  const t = useTranslations("testimonies");
  const tMap = useTranslations("map.cities");
  const format = useFormatter();

  const meta = "flex items-center gap-1.5 text-xs-2 font-medium text-muted-foreground";

  return (
    <header className="flex flex-col items-start gap-2">
      <h1 className="text-display-xl leading-snug font-bold text-foreground lg:text-display-3xl">{testimony.title}</h1>
      <p className="max-w-[1250px] text-base text-lead lg:text-display-lg">{testimony.excerpt}</p>
      <div className="flex flex-wrap items-center gap-4 pt-[18px] pb-4">
        <span className="flex min-h-[25px] items-center rounded-full bg-tag-subtle px-2.5 py-[3px] text-xs-2 font-medium text-primary">
          {t("video.tag")}
        </span>
        <span className={meta}>
          <Image
            src="/testimonies/video/meta-place.svg"
            alt=""
            width={13}
            height={13}
            className="size-4 object-contain"
          />
          {t(`places.${testimony.place}`)}، {tMap(testimony.governorate)}
        </span>
        <span className={meta}>
          <Image
            src="/testimonies/video/meta-date.svg"
            alt=""
            width={13}
            height={13}
            className="size-4 object-contain"
          />
          <time dateTime={testimony.occurredAt}>
            {format.dateTime(new Date(testimony.occurredAt), {
              day: "numeric",
              month: "long",
              year: "numeric",
              numberingSystem: "latn",
            })}
          </time>
        </span>
        <span className={meta}>
          <Image
            src="/testimonies/video/meta-author.svg"
            alt=""
            width={13}
            height={13}
            className="size-4 object-contain"
          />
          {testimony.authorName}
        </span>
      </div>
    </header>
  );
}
