import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import type { Testimony } from "../schemas";
import { BookmarkButton } from "./bookmark-button";

/** "05:17" */
function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * Figma testimony card (nodes 203:9491 "فيديو" / 203:9519 "شهادة شخصية"):
 * 130px photo with a type pill, bookmark disc and duration chip, then title,
 * two-line excerpt, place and date, and "قراءة الشهادة".
 */
export function TestimonyCard({ testimony, signedIn }: { testimony: Testimony; signedIn: boolean }) {
  const t = useTranslations("testimonies");
  const format = useFormatter();
  const personal = testimony.type === "personal";

  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border-[0.833px] border-testimony-border bg-card">
      <div className="relative h-[130px] w-full">
        <Image
          src={testimony.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 294px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
        <span
          className={`absolute start-2 top-2 rounded-[12px] px-2.5 py-[5px] text-[10.4px] leading-[15.6px] font-semibold ${personal ? "bg-personal-pill text-primary" : "bg-info-subtle text-info"}`}
        >
          {t(`types.${testimony.type}`)}
        </span>
        <BookmarkButton testimonyId={testimony.id} signedIn={signedIn} saved={testimony.bookmarked} next="/map" />
        {testimony.durationSec !== null && (
          <span
            dir="ltr"
            className="absolute end-2 bottom-[7.5px] flex items-center gap-1 rounded-[4px] bg-foreground/60 px-[7px] py-0.5 text-[10.4px] leading-[15.6px] text-primary-foreground tabular"
          >
            <Image src="/map/icons/play.svg" alt="" width={10} height={10} />
            {formatDuration(testimony.durationSec)}
          </span>
        )}
      </div>

      <div className="flex flex-col items-start p-3">
        <h3 className="line-clamp-1 text-xs-1 leading-[19.5px] font-bold text-foreground">{testimony.title}</h3>
        <p className="mt-1 line-clamp-2 h-[36.875px] text-[11.52px] leading-[18.432px] text-subtle-foreground">
          {testimony.excerpt}
        </p>
        <div className="mt-2 flex w-full items-center justify-between border-b border-hairline pb-[13px] text-xs-2 text-hint">
          <span className="flex items-center gap-[5px]">
            <Image src="/map/icons/location.svg" alt="" width={8} height={11} />
            {t(`places.${testimony.place}`)}
          </span>
          <span className="flex items-center gap-[5px]">
            <Image src="/map/icons/calendar.svg" alt="" width={10} height={11} />
            <time dateTime={testimony.occurredAt}>
              {format.dateTime(new Date(testimony.occurredAt), {
                day: "numeric",
                month: "long",
                year: "numeric",
                numberingSystem: "latn",
              })}
            </time>
          </span>
        </div>
      </div>

      <Link
        href={`/testimonies/${testimony.id}`}
        className="flex h-[60px] items-center justify-center gap-2 text-xs-1 leading-[19.5px] font-bold text-primary outline-none after:absolute after:inset-0 hover:underline focus-visible:underline"
      >
        {t("read")}
        <span className="sr-only">: {testimony.title}</span>
        <Image src="/map/icons/arrow-green.svg" alt="" width={9} height={8} className="ltr:-scale-x-100" />
      </Link>
    </article>
  );
}
