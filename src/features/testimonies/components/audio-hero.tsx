import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";

import type { Testimony } from "../schemas";

/**
 * Hero of an audio or written testimony: the Gaza photo under the same scrim as the
 * testimonies hero, the type tag, title and lead at the start edge, and the
 * place, date and author along the bottom.
 */
export function AudioHero({ testimony, tag }: { testimony: Testimony; tag: "audioTag" | "writtenTag" }) {
  const t = useTranslations("testimonies");
  const tMap = useTranslations("map.cities");
  const format = useFormatter();

  const meta = "flex items-center gap-1.5 text-[12px] leading-4 text-primary-foreground/90";

  return (
    <section className="relative mx-4 mt-3.5 flex min-h-[420px] items-end overflow-hidden rounded-[32px] lg:mx-[37px] lg:h-[432px] lg:min-h-0">
      <Image
        src="/testimonies/hero.jpg"
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) calc(100vw - 74px), 100vw"
        className="object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-hero-scrim ltr:-scale-x-100" />

      <div className="relative flex w-full flex-col items-start gap-3 px-6 pt-12 pb-8 lg:max-w-[900px] lg:ps-[62px] lg:pb-12">
        <span className="rounded-full bg-primary-foreground/15 px-3 py-1 text-xs-2 font-medium text-primary-foreground backdrop-blur-xs">
          {t(`video.${tag}`)}
        </span>
        <h1 className="text-display-3xl font-bold text-primary-foreground lg:text-display-5xl">{testimony.title}</h1>
        <p className="max-w-[760px] text-base text-hero-subtle lg:text-display-lg">{testimony.excerpt}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3">
          <span className={meta}>
            <span
              aria-hidden
              className="flex size-6 items-center justify-center rounded-full bg-solid-action text-xs-2 font-bold"
            >
              {[...testimony.authorName][0]}
            </span>
            {testimony.authorName}
          </span>
          <span className={meta}>
            {t(`places.${testimony.place}`)}، {tMap(testimony.governorate)}
          </span>
          <time dateTime={testimony.occurredAt} className={meta}>
            {format.dateTime(new Date(testimony.occurredAt), {
              day: "numeric",
              month: "long",
              year: "numeric",
              numberingSystem: "latn",
            })}
          </time>
        </div>
      </div>
    </section>
  );
}
