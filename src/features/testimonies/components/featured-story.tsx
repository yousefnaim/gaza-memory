import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import type { Testimony } from "../schemas";

/**
 * Featured story (Figma "Article - Featured Story Card", node 207:10990): a
 * wide card with the photo at the start edge ("قصة مميزة" badge on it) and
 * badges, title, excerpt, the read button and date / place / author at the end.
 */
export function FeaturedStory({ testimony }: { testimony: Testimony }) {
  const t = useTranslations("testimonies");
  const format = useFormatter();
  const personal = testimony.type === "personal";

  return (
    <article className="relative grid overflow-hidden rounded-lg border border-testimony-border bg-card shadow-xs lg:grid-cols-[42fr_58fr]">
      <div className="relative h-56 lg:h-[273.5px]">
        <Image
          src={testimony.image}
          alt=""
          fill
          priority
          sizes="(min-width: 1280px) 30vw, 100vw"
          className="object-cover"
        />
        <span className="absolute start-4 top-4 flex items-center gap-1.5 rounded-full bg-featured/90 px-3 py-1.5 text-[12px] leading-4 font-semibold text-primary-foreground shadow-xs backdrop-blur-xs">
          {t("catalog.featured")}
          <Image src="/testimonies/icons/star.svg" alt="" width={11} height={11} />
        </span>
      </div>

      <div className="flex flex-col justify-between gap-6 p-7">
        <div className="flex flex-col items-start gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`flex items-center gap-1.5 rounded-[8px] border px-3 py-1 text-[11px] leading-[16.5px] font-medium ${personal ? "border-destructive-subtle bg-destructive-subtle text-destructive" : "border-info-subtle bg-info-subtle text-info"}`}
            >
              {personal && <Image src="/testimonies/icons/badge-personal.svg" alt="" width={9} height={10} />}
              {t(`catalog.typeLabels.${testimony.type}`)}
            </span>
            {testimony.verification === "verified" && (
              <span className="flex items-center gap-1.5 rounded-[8px] border border-success-subtle bg-success-subtle px-3 py-1 text-[11px] leading-[16.5px] font-medium text-success">
                <Image src="/testimonies/icons/badge-verified.svg" alt="" width={10} height={10} />
                {t("verification.verified")}
              </span>
            )}
          </div>
          <h2 className="text-display-xl leading-[37.5px] font-bold text-foreground">{testimony.title}</h2>
          <p className="line-clamp-3 text-xs-1 leading-[19.5px] text-description">{testimony.excerpt}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-[17px]">
          <Link
            href={`/testimonies/${testimony.id}`}
            className="flex h-9 w-[145px] items-center justify-center gap-2.5 rounded-lg border border-primary bg-primary text-xs-1 leading-[19.5px] font-bold text-primary-foreground outline-none hover:bg-primary-hover focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Image
              src="/testimonies/icons/arrow-white.svg"
              alt=""
              width={16}
              height={14}
              className="ltr:-scale-x-100"
            />
            {t("catalog.readLong")}
          </Link>
          <div className="flex flex-wrap items-center gap-4 text-[12px] leading-4 text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Image src="/testimonies/icons/meta-author.svg" alt="" width={10} height={12} />
              {testimony.authorName}
            </span>
            <span className="flex items-center gap-1.5">
              <Image src="/testimonies/icons/meta-place.svg" alt="" width={9} height={12} />
              {t(`places.${testimony.place}`)}
            </span>
            <span className="flex items-center gap-1.5">
              <Image src="/testimonies/icons/meta-date.svg" alt="" width={10} height={12} />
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
      </div>
    </article>
  );
}
