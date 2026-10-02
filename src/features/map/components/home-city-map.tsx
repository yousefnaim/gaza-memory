"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Link } from "@/i18n/navigation";

import type { CitySlug, CityStat } from "../schemas";
import { MapStage } from "./map-stage";

const DEFAULT_CITY: CitySlug = "khan-younis";

/**
 * Home page map (Figma "الخريطة التفاعلية", node 55:6029): a 436px strip with
 * the "ملخص المشهد" panel on the left; "عرض التفاصيل" opens the map page on
 * the selected city.
 */
export function HomeCityMap({ cities }: { cities: CityStat[] }) {
  const t = useTranslations("map.preview");
  const [selected, setSelected] = useState<CitySlug>(() =>
    cities.some((city) => city.slug === DEFAULT_CITY) ? DEFAULT_CITY : (cities[0]?.slug ?? DEFAULT_CITY),
  );
  const city = cities.find((c) => c.slug === selected);

  return (
    <section aria-labelledby="map-title" className="relative flex flex-col py-2.5">
      {/* Above the map on phones; over its left edge from lg, as in Figma. */}
      <div className="flex flex-col items-center gap-2 px-4 pb-4 text-center text-card-heading lg:absolute lg:top-2.5 lg:-left-[15px] lg:z-10 lg:h-32 lg:w-[501px] lg:justify-center lg:pb-0 lg:text-primary-foreground">
        <h2 id="map-title" className="text-display-lg font-bold">
          {t("title")}
        </h2>
        <p className="text-xs-1 leading-[19.5px]">{t("hint")}</p>
      </div>

      <MapStage
        cities={cities}
        selected={selected}
        onSelect={setSelected}
        controls="map-summary"
        className="h-[436px] [--stage-h:436px] [--stage-slide:120px]"
      />

      {city && (
        <div
          id="map-summary"
          aria-live="polite"
          className="relative mx-4 -mt-24 flex flex-col gap-2 overflow-hidden rounded-lg bg-card px-[18px] py-3.5 shadow-floating sm:mx-auto sm:w-[352px] lg:absolute lg:top-[120px] lg:left-[75px] lg:mt-0 lg:h-[299px]"
        >
          <div className="flex items-center justify-between">
            <p className="text-[14px] font-bold text-card-heading">{t("summary")}</p>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-live">
              <span aria-hidden className="size-[7px] rounded-full bg-live" />
              {t("live")}
            </p>
          </div>
          <div aria-hidden className="h-px bg-card-border" />
          <dl className="flex flex-col gap-[5px] text-[12px] leading-[25px] lg:h-[162px]">
            <SummaryRow label={t("reportsToday")} value={city.reportsToday} />
            <SummaryRow label={t("casualties")} value={city.casualties} />
            <SummaryRow label={t("destruction")} value={`${city.destructionPct}%`} />
            <SummaryRow label={t("testimonies")} value={city.testimonies} />
          </dl>
          <Link
            href={{ pathname: "/map", query: { city: city.slug } }}
            className="mt-2 flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-[12px] font-semibold text-primary-foreground outline-none hover:bg-primary-hover focus-visible:ring-3 focus-visible:ring-ring/50 lg:mt-0"
          >
            {t("details")}
            <Image
              src="/home/icons/arrow-left-15-white.svg"
              alt=""
              width={15}
              height={15}
              className="ltr:-scale-x-100"
            />
          </Link>
        </div>
      )}
    </section>
  );
}

function SummaryRow({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-meta">{label}</dt>
      <dd dir="ltr" className="font-bold text-card-heading tabular">
        {value}
      </dd>
    </div>
  );
}
