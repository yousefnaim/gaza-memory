"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

import type { CitySlug, CityStat, MapOverview } from "../schemas";
import { MapStage } from "./map-stage";

/** Figma shows Gaza City inspected when the page opens. */
const DEFAULT_CITY: CitySlug = "gaza";

/** Figma prints stat numbers with Latin digits and thousands separators ("1,399"). */
const latin = new Intl.NumberFormat("en-US");

type MapExplorerProps = {
  cities: CityStat[];
  overview: MapOverview;
  /** City from the URL (`?city=`), which also filters the testimonies below. */
  city?: CitySlug;
};

/**
 * Map page canvas (Figma "Section - MapCanvasContainer", node 203:7931):
 * 850px satellite map with the title and city inspection card on the left,
 * the "إجمالي" totals in the middle and pins on the strip. Picking a city
 * writes `?city=` so the testimonies list follows; from xl down the cards
 * stack under the map.
 */
export function MapExplorer({ cities, overview, city }: MapExplorerProps) {
  const t = useTranslations("map.canvas");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<CitySlug | null>(city ?? DEFAULT_CITY);
  // Follow the URL when it changes elsewhere (filters bar, back button).
  const [urlCity, setUrlCity] = useState(city);
  // The opening Gaza card is only a preview; totals follow a city once one is chosen.
  const [picked, setPicked] = useState(false);
  if (city !== urlCity) {
    setUrlCity(city);
    setSelected(city ?? null);
  }

  function writeCity(slug: CitySlug | null) {
    const query = Object.fromEntries(searchParams.entries());
    delete query.page;
    if (slug) query.city = slug;
    else delete query.city;
    router.replace({ pathname: "/map", query }, { scroll: false });
  }

  function select(slug: CitySlug) {
    setPicked(true);
    setSelected(slug);
    writeCity(slug);
  }

  function close() {
    setSelected(null);
    if (city) writeCity(null);
  }

  const current = cities.find((c) => c.slug === selected);
  const top = cities.reduce<CityStat | undefined>(
    (best, c) => (!best || c.testimonies > best.testimonies ? c : best),
    undefined,
  );

  return (
    <section aria-labelledby="map-canvas-title" className="relative flex flex-col gap-4 xl:block">
      <div className="flex flex-col items-center gap-2 text-center text-card-heading xl:pointer-events-none xl:absolute xl:top-[104px] xl:left-[125px] xl:z-10 xl:h-32 xl:w-[501px] xl:justify-center xl:text-primary-foreground">
        <h2 id="map-canvas-title" className="text-display-lg font-bold">
          {t("title")}
        </h2>
        <p className="text-xs-1 leading-[19.5px]">{t("hint")}</p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-map-canvas-border bg-map-canvas shadow-canvas">
        <MapStage
          cities={cities}
          selected={selected}
          onSelect={select}
          controls="city-detail"
          popupClassName="min-[1440px]:flex"
          popupOffset={14}
          className="h-[400px] [--stage-h:400px] [--stage-slide:108px] xl:h-[848px] xl:[--stage-h:848px] xl:[--stage-shift:max(0px,calc(711px_-_50%))] xl:[--stage-slide:0px]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:contents">
        <OverviewCard overview={overview} city={city || picked ? current : undefined} />
        <div id="city-detail" aria-live="polite" className="xl:absolute xl:top-[232px] xl:left-[183.5px] xl:z-10">
          {current && <CityDetailCard city={current} top={current.slug === top?.slug} onClose={close} />}
        </div>
      </div>
    </section>
  );
}

/**
 * Figma "إجمالي" totals (node 203:8603): 216×199 white card. Shows the
 * selected city's totals, or the whole Strip when no city is selected.
 */
function OverviewCard({ overview, city }: { overview: MapOverview; city?: CityStat }) {
  const t = useTranslations("map");
  const stats: MapOverview = city ?? overview;
  return (
    <div className="flex flex-col gap-2 overflow-hidden rounded-lg bg-card px-[18px] py-3.5 shadow-floating xl:absolute xl:top-[60px] xl:left-1/2 xl:z-10 xl:h-[199px] xl:w-[216px]">
      <div className="flex items-center justify-between">
        <p aria-live="polite" className="text-[14px] font-bold text-card-heading">
          {city ? t("overview.cityTitle", { city: t(`cities.${city.slug}`) }) : t("overview.title")}
        </p>
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-live">
          <span aria-hidden className="size-[7px] rounded-full bg-live" />
          {t("overview.live")}
        </p>
      </div>
      <div aria-hidden className="h-px bg-card-border" />
      <dl className="flex flex-col gap-[5px] text-[12px] leading-[25px]">
        <Row label={t("overview.testimonies")} value={latin.format(stats.testimonies)} />
        <Row label={t("overview.visualMaterials")} value={latin.format(stats.visualMaterials)} />
        <Row label={t("overview.destruction")} value={`${stats.destructionPct}%`} />
        <Row label={t("overview.casualties")} value={latin.format(stats.casualties)} />
      </dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-meta">{label}</dt>
      <dd dir="ltr" className="font-bold text-card-heading tabular">
        {value}
      </dd>
    </div>
  );
}

const TILES = [
  { key: "testimonies", icon: "stat-testimonies", width: 15, height: 12 },
  { key: "visualMaterials", icon: "stat-visual", width: 9, height: 11 },
  { key: "incidents", icon: "stat-incidents", width: 9, height: 12 },
  { key: "stories", icon: "stat-stories", width: 11, height: 12 },
] as const;

/** Figma "Selected City Detail Popover / Inspection Card" (node 203:8651), 384px. */
function CityDetailCard({ city, top, onClose }: { city: CityStat; top: boolean; onClose: () => void }) {
  const t = useTranslations("map");
  const locale = useLocale() as Locale;

  return (
    <article className="w-full overflow-hidden rounded-lg border border-hairline bg-card/95 p-px shadow-popover backdrop-blur-[6px] xl:w-[384px]">
      <div className="relative h-36 overflow-hidden bg-map-canvas">
        <Image src={city.image} alt="" fill sizes="384px" className="object-cover brightness-95" />
        <button
          type="button"
          onClick={onClose}
          aria-label={t("detail.close")}
          className="absolute end-2.5 top-2.5 flex size-7 items-center justify-center rounded-full bg-foreground/50 outline-none hover:bg-foreground/70 focus-visible:ring-3 focus-visible:ring-ring/80"
        >
          <Image src="/map/icons/close.svg" alt="" width={8} height={8} />
        </button>
        <span className="absolute start-3 bottom-2.5 flex items-center gap-1.5 rounded-[6px] border border-governorate-badge-border bg-governorate-badge px-[11px] py-[5px] text-xs-2 font-bold text-governorate-badge-foreground backdrop-blur-[2px]">
          <Image src="/map/icons/governorate.svg" alt="" width={10} height={10} />
          {t(`governorates.${city.slug}`)}
        </span>
      </div>

      <div className="flex flex-col px-5 pt-5 pb-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-strong-foreground">
            <Image src="/map/icons/city-pin.svg" alt="" width={11} height={14} />
            {t(`fullNames.${city.slug}`)}
          </h3>
          {top && (
            <span className="rounded-full border border-top-badge-border bg-top-badge px-[9px] py-[3px] text-xs-2 font-bold text-top-badge-foreground">
              {t("detail.top")}
            </span>
          )}
        </div>
        <p className="mt-3 text-xs-1 leading-[19.5px] text-subtle-foreground">{city.description[locale]}</p>
        <div className="mt-1.5 grid grid-cols-2 gap-2 py-2">
          {TILES.map((tile) => (
            <div
              key={tile.key}
              className="flex h-[57px] items-center justify-between rounded-md border border-hairline bg-tile p-[11px]"
            >
              <div className="flex flex-col items-start">
                <p className="text-xs-2 font-medium text-subtle-foreground">{t(`detail.${tile.key}`)}</p>
                <p dir="ltr" className="text-xs-1 leading-[19.5px] font-bold text-strong-foreground tabular">
                  {latin.format(city[tile.key])}
                </p>
              </div>
              <Image src={`/map/icons/${tile.icon}.svg`} alt="" width={tile.width} height={tile.height} />
            </div>
          ))}
        </div>
        <Link
          href={{ pathname: "/testimonies", query: { city: city.slug } }}
          className="mt-9 flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-xs-1 leading-[19.5px] font-bold text-primary-foreground shadow-action outline-none hover:bg-primary-hover focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t("detail.archive")}
          <Image src="/map/icons/arrow-white.svg" alt="" width={9} height={8} className="ltr:-scale-x-100" />
        </Link>
      </div>
    </article>
  );
}
