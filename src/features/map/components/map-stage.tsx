"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

import { localeDirection, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

import type { CitySlug, CityStat } from "../schemas";

/*
 * The satellite strip with city pins, shared by the home map (Figma node
 * 55:6029) and the map page canvas (node 203:8601). Positions are
 * geographic, so the stage uses physical left/right in both directions; text
 * inside the popup follows the locale.
 *
 * The image is cropped like `object-cover` by a wrapper that keeps its
 * natural ratio, so pins (stored as fractions of the image) stay on their
 * city at any width. The parent sets the strip height in `--stage-h`; on
 * narrow screens the crop may slide up to `--stage-slide` east so the strip
 * and its labels stay in view, and `--stage-shift` moves it west to clear a
 * panel on the left. The wrapper is a size container: `100cqw` is the image
 * width, `IMAGE_H` its height.
 */
export const MAP_SRC = "/home/gaza-map.jpg";
const IMAGE_RATIO = "(1916 / 821)";
const IMAGE_H = `(100cqw / ${IMAGE_RATIO})`;
const POPUP_H = 195;
const POPUP_GAP = 12;

/*
 * Marker sizes measured on the Figma map, at the rendered scale. `reach` is
 * the distance from the top of the pin group (label or marker, whichever is
 * higher) down to the marker tip, which sits on the city.
 */
const PIN = { width: 23, height: 33, reach: 41 };
const ACTIVE_PIN = { width: 36, height: 56, reach: 56 };

type MapStageProps = {
  cities: CityStat[];
  selected: CitySlug | null;
  onSelect: (slug: CitySlug) => void;
  /** Id of the panel the pins update (for `aria-controls`). */
  controls: string;
  /** Sets `--stage-h` / `--stage-slide` / `--stage-shift` and the matching height. */
  className: string;
  /** Classes that reveal the city card beside the selected pin (hidden by default). */
  popupClassName?: string;
  /** Popup top relative to the pin tip (Figma: -63.5 on the home map, +14 on the map page). */
  popupOffset?: number;
};

export function MapStage({
  cities,
  selected,
  onSelect,
  controls,
  className,
  popupClassName = "md:flex",
  popupOffset = -63.5,
}: MapStageProps) {
  const t = useTranslations("map");
  const dir = localeDirection[useLocale() as Locale];

  return (
    <div className={cn("relative w-full overflow-hidden", className)}>
      <div
        dir="ltr"
        className="@container absolute top-1/2 aspect-[1916/821] -translate-x-1/2 -translate-y-1/2"
        style={{
          width: `max(100%, calc(var(--stage-h) * ${IMAGE_RATIO}))`,
          left: `calc(50% - min(var(--stage-slide, 0px), max(0px, (var(--stage-h) * ${IMAGE_RATIO} - 100%) / 2)) + var(--stage-shift, 0px))`,
        }}
      >
        <Image src={MAP_SRC} alt={t("canvas.label")} fill sizes="max(100vw, 1980px)" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-foreground/20" />

        {cities.map((c) => {
          const active = c.slug === selected;
          const pin = active ? ACTIVE_PIN : PIN;
          return (
            <div
              key={c.slug}
              className={cn("absolute", active && "z-10")}
              style={{
                left: `${c.pin.x * 100}%`,
                top: `${c.pin.y * 100}%`,
                transform: `translate(-${pin.width / 2}px, -${pin.reach}px)`,
              }}
            >
              {/* Phones get 80% pins, scaled around the tip so it stays on the city. */}
              <div className="max-sm:scale-[0.8]" style={{ transformOrigin: `${pin.width / 2}px ${pin.reach}px` }}>
                {active && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-5 left-[18px] size-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-map-glow"
                  />
                )}
                <button
                  type="button"
                  onClick={() => onSelect(c.slug)}
                  aria-pressed={active}
                  aria-controls={controls}
                  className={cn(
                    "group relative flex items-start rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/80",
                    active ? "gap-[15px]" : "gap-[12.5px]",
                  )}
                >
                  <PinMarker active={active} />
                  <span
                    dir="auto"
                    className={cn(
                      "h-[38px] rounded-[7px] border-2 px-3.5 text-[20px] leading-[34px] font-bold whitespace-nowrap shadow-dropdown transition-colors",
                      active
                        ? "mt-[3px] border-primary-foreground/45 bg-primary text-primary-foreground"
                        : "border-transparent bg-card text-heading group-hover:bg-secondary",
                    )}
                  >
                    {t(`cities.${c.slug}`)}
                  </span>
                </button>
                {active && (
                  <CityPopup
                    city={c}
                    dir={dir}
                    className={popupClassName}
                    style={{
                      // Beside the chip, vertically clamped inside the strip.
                      top: `calc(clamp(calc((${IMAGE_H} - var(--stage-h)) / 2 + ${POPUP_GAP}px), calc(${IMAGE_H} * ${c.pin.y} + ${popupOffset}px), calc((${IMAGE_H} + var(--stage-h)) / 2 - ${POPUP_H + POPUP_GAP}px)) - ${IMAGE_H} * ${c.pin.y} + ${pin.reach}px)`,
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Figma map markers: a green dot with a white rim and white point for each
 * city; the selected city gets the large green drop with a white centre.
 */
function PinMarker({ active }: { active: boolean }) {
  if (active) {
    return (
      <svg
        aria-hidden
        viewBox="0 0 36 56"
        width={ACTIVE_PIN.width}
        height={ACTIVE_PIN.height}
        className="shrink-0 text-primary drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]"
      >
        <path d="M14.5 48h7L18 56Z" fill="white" />
        <path
          d="M18 2C9.2 2 2 9 2 17.6 2 28 13 37 18 49c5-12 16-21 16-31.4C34 9 26.8 2 18 2Z"
          fill="currentColor"
          stroke="white"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="17" r="6" fill="white" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden
      viewBox="0 0 23 33"
      width={PIN.width}
      height={PIN.height}
      className="mt-2 shrink-0 text-primary drop-shadow-[0_2px_3px_rgb(0_0_0/0.3)]"
    >
      <path d="M4.5 17h14L11.5 33Z" fill="white" />
      <circle cx="11.5" cy="11.5" r="11.5" fill="white" />
      <circle cx="11.5" cy="11.5" r="9.5" fill="currentColor" />
    </svg>
  );
}

/** Figma city card beside the selected pin (nodes 185:1915 / 203:8623), 184×195. */
function CityPopup({
  city,
  dir,
  style,
  className,
}: {
  city: CityStat;
  dir: "rtl" | "ltr";
  style: React.CSSProperties;
  className: string;
}) {
  const t = useTranslations("map");
  return (
    <div
      dir={dir}
      style={style}
      className={cn(
        "absolute left-full ml-[26px] hidden w-[184px] flex-col gap-2 overflow-hidden rounded-lg border border-muted bg-card px-[18px] py-3.5 shadow-floating",
        className,
      )}
    >
      <div className="relative h-[98px] w-full overflow-hidden rounded-sm">
        <Image src={city.image} alt="" fill sizes="148px" className="object-cover" />
      </div>
      <div aria-hidden className="h-px bg-card-border" />
      <p className="text-base font-bold text-heading">{t(`fullNames.${city.slug}`)}</p>
      <div className="flex items-center justify-between text-xs-2 font-medium text-muted-foreground">
        <span className="tabular">{t("popup.stories", { count: String(city.stories) })}</span>
        <span aria-hidden className="h-[15px] w-px bg-hint" />
        <span className="tabular">{t("popup.destruction", { value: String(city.destructionPct) })}</span>
      </div>
    </div>
  );
}
