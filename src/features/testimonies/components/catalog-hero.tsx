"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "@/i18n/navigation";
import { CITY_SLUGS } from "@/lib/governorates";

import { catalogHref } from "../catalog-url";
import { DATE_RANGES, TESTIMONY_TYPES, VERIFICATION_LEVELS, type CatalogQuery } from "../schemas";

const ALL = "all";

/**
 * Hero of the testimonies page (Figma "Frame 14", node 203:10299): the Gaza
 * photo under a scrim, title and subtitle, the search box (768px, radius 16)
 * and four quick-filter chips. Searching and picking a chip write the URL.
 */
export function CatalogHero({ query }: { query: CatalogQuery }) {
  const t = useTranslations("testimonies.catalog");
  const tTestimonies = useTranslations("testimonies");
  const router = useRouter();
  const [text, setText] = useState(query.q ?? "");

  const go = (patch: Partial<Omit<CatalogQuery, "page">>) => router.push(catalogHref(query, patch), { scroll: false });

  return (
    <section className="relative mx-4 mt-3.5 flex min-h-[520px] items-center overflow-hidden rounded-[32px] lg:mx-[37px] lg:h-[432px] lg:min-h-0">
      <Image
        src="/testimonies/hero.jpg"
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) calc(100vw - 74px), 100vw"
        className="object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-hero-scrim ltr:-scale-x-100" />

      <div className="relative flex w-full flex-col items-start gap-8 px-6 py-12 lg:w-[768px] lg:-translate-y-3.5 lg:gap-12 lg:py-0 lg:ps-[62px]">
        <div className="flex flex-col items-start gap-2">
          <h1 className="text-display-3xl font-bold text-primary-foreground lg:text-display-5xl lg:whitespace-nowrap">
            {t("hero.title")}
          </h1>
          <p className="max-w-[677px] text-display-lg text-hero-subtle">{t("hero.subtitle")}</p>
        </div>

        <div className="flex w-full flex-col gap-6 lg:w-[768px]">
          <form
            role="search"
            aria-label={t("search.label")}
            onSubmit={(event) => {
              event.preventDefault();
              go({ q: text.trim() || undefined });
            }}
            className="relative flex items-center gap-2 rounded-lg border border-hairline bg-card p-[9px] shadow-xl"
          >
            <input
              type="search"
              name="q"
              value={text}
              maxLength={100}
              onChange={(event) => setText(event.target.value)}
              placeholder={t("search.placeholder")}
              aria-label={t("search.label")}
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-xs-1 leading-[19.5px] text-foreground outline-none placeholder:text-hint"
            />
            <button
              type="submit"
              aria-label={t("search.submit")}
              className="flex size-12 shrink-0 items-center justify-center rounded-md bg-apply outline-none hover:bg-apply-hover focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Image src="/testimonies/icons/search-white.svg" alt="" width={18} height={18} />
            </button>
          </form>

          <div
            role="group"
            aria-label={t("chips.label")}
            className="flex flex-wrap items-center gap-2 lg:justify-center"
          >
            <Chip
              icon="chip-place"
              label={t("chips.place")}
              all={t("chips.all")}
              value={query.city.length === 1 ? query.city[0]! : ALL}
              active={query.city.length > 0}
              options={CITY_SLUGS.map((slug) => ({ value: slug, label: t(`places.${slug}`) }))}
              onChange={(value) => go({ city: value === ALL ? [] : [value as (typeof CITY_SLUGS)[number]] })}
            />
            <Chip
              icon="chip-type"
              label={t("chips.type")}
              all={t("chips.all")}
              value={query.type.length === 1 ? query.type[0]! : ALL}
              active={query.type.length > 0}
              options={TESTIMONY_TYPES.map((type) => ({ value: type, label: t(`typeLabels.${type}`) }))}
              onChange={(value) => go({ type: value === ALL ? [] : [value as (typeof TESTIMONY_TYPES)[number]] })}
            />
            <Chip
              icon="chip-date"
              label={t("chips.date")}
              all={t("chips.all")}
              value={query.date}
              active={query.date !== ALL}
              options={DATE_RANGES.filter((range) => range !== ALL).map((range) => ({
                value: range,
                label: t(`dates.${range as Exclude<(typeof DATE_RANGES)[number], "all">}`),
              }))}
              onChange={(value) => go({ date: value as (typeof DATE_RANGES)[number] })}
            />
            <Chip
              icon="chip-verification"
              label={t("chips.verification")}
              all={t("chips.all")}
              value={query.verification ?? ALL}
              active={!!query.verification}
              options={VERIFICATION_LEVELS.map((level) => ({
                value: level,
                label: tTestimonies(`verification.${level}`),
              }))}
              onChange={(value) =>
                go({ verification: value === ALL ? undefined : (value as (typeof VERIFICATION_LEVELS)[number]) })
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}

type ChipProps = {
  icon: string;
  label: string;
  all: string;
  value: string;
  active: boolean;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

/** Quick filter (Figma "Button - Filter Dropdown"): frosted white pill, 12px label, chevron. */
function Chip({ icon, label, all, value, active, options, onChange }: ChipProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={`flex items-center gap-2 rounded-lg bg-card/95 px-3 py-2 text-[12px] leading-4 shadow-xs backdrop-blur-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${active ? "font-bold text-primary" : "text-foreground"}`}
      >
        <Image src={`/testimonies/icons/${icon}.svg`} alt="" width={13} height={12} className="h-3 w-auto" />
        {label}
        <Image src="/testimonies/icons/chip-chevron.svg" alt="" width={9} height={5} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto min-w-40">
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          <DropdownMenuRadioItem value={ALL}>{all}</DropdownMenuRadioItem>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
