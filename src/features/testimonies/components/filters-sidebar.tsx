"use client";

import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { useRouter } from "@/i18n/navigation";
import { CITY_SLUGS } from "@/lib/governorates";

import { catalogHref } from "../catalog-url";
import { DATE_RANGES, TESTIMONY_TYPES, type CatalogFacets, type CatalogQuery } from "../schemas";

/** Sidebar type order from Figma; the other kinds (photos, reports) follow. */
const TYPE_ORDER = [
  "personal",
  "audio",
  "video",
  "text",
  "photo",
  "report",
] as const satisfies readonly (typeof TESTIMONY_TYPES)[number][];

/**
 * "Aside - SidebarFilters" (Figma node 207:10804): a white card with the
 * "تصفية النتائج" header and reset, then the place, type and date groups.
 * Every row is a checkbox with its count; "all" clears the group. Place and
 * type take several values, date takes one. Changes write the URL at once.
 */
export function FiltersSidebar({ query, facets }: { query: CatalogQuery; facets: CatalogFacets }) {
  const t = useTranslations("testimonies.catalog");
  const router = useRouter();

  const go = (patch: Partial<Omit<CatalogQuery, "page">>) => router.push(catalogHref(query, patch), { scroll: false });
  const toggle = <T extends string>(current: T[], value: T) =>
    current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
  const dirty = query.city.length > 0 || query.type.length > 0 || query.date !== "all" || !!query.verification;

  return (
    <aside
      aria-label={t("sidebar.title")}
      className="flex flex-col gap-6 rounded-lg border border-card-border/70 bg-card p-[21px] shadow-xs"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-[13px]">
        <div className="flex items-center gap-2 text-[14px] leading-5 text-foreground">
          <Image src="/testimonies/icons/sliders.svg" alt="" width={14} height={13} />
          {t("sidebar.title")}
        </div>
        <button
          type="button"
          disabled={!dirty}
          onClick={() => go({ city: [], type: [], date: "all", verification: undefined })}
          className="flex items-center gap-1 rounded-sm text-[12px] leading-4 font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 disabled:hover:no-underline"
        >
          <Image src="/testimonies/icons/reset.svg" alt="" width={9} height={9} />
          {t("sidebar.reset")}
        </button>
      </div>

      <Group icon="group-place" title={t("sidebar.place")}>
        <Row
          label={t("sidebar.allPlaces")}
          count={facets.city.all}
          checked={query.city.length === 0}
          onChange={() => go({ city: [] })}
        />
        {CITY_SLUGS.map((slug) => (
          <Row
            key={slug}
            label={t(`places.${slug}`)}
            count={facets.city[slug]}
            checked={query.city.includes(slug)}
            onChange={() => go({ city: toggle(query.city, slug) })}
          />
        ))}
      </Group>

      <Group icon="group-type" title={t("sidebar.type")} separated>
        <Row
          label={t("sidebar.allTypes")}
          count={facets.type.all}
          checked={query.type.length === 0}
          onChange={() => go({ type: [] })}
        />
        {TYPE_ORDER.map((type) => (
          <Row
            key={type}
            label={t(`typeLabels.${type}`)}
            count={facets.type[type]}
            checked={query.type.includes(type)}
            onChange={() => go({ type: toggle(query.type, type) })}
          />
        ))}
      </Group>

      <Group icon="group-date" title={t("sidebar.date")} separated>
        <Row
          label={t("sidebar.allDates")}
          count={facets.date.all}
          checked={query.date === "all"}
          onChange={() => go({ date: "all" })}
        />
        {DATE_RANGES.filter((range) => range !== "all").map((range) => (
          <Row
            key={range}
            label={t(`dates.${range as Exclude<(typeof DATE_RANGES)[number], "all">}`)}
            count={facets.date[range]}
            checked={query.date === range}
            onChange={() => go({ date: query.date === range ? "all" : range })}
          />
        ))}
      </Group>
    </aside>
  );
}

function Group({
  icon,
  title,
  separated,
  children,
}: {
  icon: string;
  title: string;
  separated?: boolean;
  children: ReactNode;
}) {
  const t = useTranslations("testimonies.catalog.sidebar");
  const [open, setOpen] = useState(true);

  return (
    <section className={separated ? "border-t border-hairline pt-[13px]" : undefined}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={t("toggle", { group: title })}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-2 rounded-sm text-[12px] leading-4 text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex items-center gap-2">
          <Image src={`/testimonies/icons/${icon}.svg`} alt="" width={12} height={12} className="h-3 w-auto" />
          {title}
        </span>
        <Image
          src="/testimonies/icons/group-chevron.svg"
          alt=""
          width={9}
          height={5}
          className={open ? undefined : "rotate-180"}
        />
      </button>
      {open && <div className="mt-3 flex flex-col gap-2 ps-1">{children}</div>}
    </section>
  );
}

function Row({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) {
  const format = useFormatter();
  return (
    <label className="flex cursor-pointer items-center justify-between gap-2 text-[12px] leading-4">
      <span className="flex items-center gap-2">
        <Checkbox checked={checked} onCheckedChange={onChange} className="size-4 rounded-[4px]" />
        <span className={checked ? "text-description" : "text-subtle-foreground"}>{label}</span>
      </span>
      <span className="text-[11px] text-subtle-foreground tabular" dir="ltr">
        {format.number(count, { numberingSystem: "latn" })}
      </span>
    </label>
  );
}
