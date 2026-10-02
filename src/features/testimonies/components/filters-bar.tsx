"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";
import { CITY_SLUGS } from "@/lib/governorates";

import { EVENT_TYPES, TESTIMONY_SORTS, TESTIMONY_TYPES, type TestimonySort } from "../schemas";

const ALL = "all";

type Filters = { city: string; type: string; event: string; sort: TestimonySort };

type FiltersBarProps = {
  /** Current values from the URL; the bar keeps an editable draft until "تطبيق". */
  city?: string;
  type?: string;
  event?: string;
  sort: TestimonySort;
};

/**
 * Figma "Section - SearchAndFiltersBar" (node 203:7864): four inline
 * dropdowns in a hairline box, a "clear" link, then "تطبيق" (apply) and
 * "إعادة الضبط" (reset everything). Applying writes the URL; page resets to 1.
 */
export function FiltersBar({ city, type, event, sort }: FiltersBarProps) {
  const t = useTranslations("map");
  const tTestimonies = useTranslations("testimonies");
  const router = useRouter();
  const initial: Filters = { city: city ?? ALL, type: type ?? ALL, event: event ?? ALL, sort };
  const [draft, setDraft] = useState<Filters>(initial);
  const set = (key: keyof Filters) => (value: string) => setDraft((d) => ({ ...d, [key]: value }));

  function apply() {
    const query: Record<string, string> = {};
    for (const key of ["city", "type", "event"] as const) if (draft[key] !== ALL) query[key] = draft[key];
    if (draft.sort !== "newest") query.sort = draft.sort;
    router.push({ pathname: "/map", query }, { scroll: false });
  }

  function resetAll() {
    setDraft({ city: ALL, type: ALL, event: ALL, sort: "newest" });
    router.push("/map", { scroll: false });
  }

  return (
    <section
      aria-label={t("filters.label")}
      className="flex flex-col gap-4 rounded-lg border border-filter-border bg-card p-4 shadow-raised lg:flex-row lg:items-center lg:justify-between lg:p-[21px]"
    >
      <div className="grid grid-cols-1 gap-3 rounded-[10px] border-[0.833px] border-filter-divider px-4 py-3 sm:grid-cols-2 lg:flex lg:w-[903.672px] lg:max-w-full lg:items-center">
        <Filter
          icon="filter-city"
          label={t("filters.city")}
          value={draft.city}
          onChange={set("city")}
          options={[
            { value: ALL, label: t("filters.allCities") },
            ...CITY_SLUGS.map((slug) => ({ value: slug, label: t(`cities.${slug}`) })),
          ]}
        />
        <Divider />
        <Filter
          icon="filter-type"
          label={t("filters.type")}
          value={draft.type}
          onChange={set("type")}
          options={[
            { value: ALL, label: t("filters.allTypes") },
            ...TESTIMONY_TYPES.map((key) => ({ value: key, label: tTestimonies(`types.${key}`) })),
          ]}
        />
        <Divider />
        <Filter
          icon="filter-event"
          label={t("filters.event")}
          value={draft.event}
          onChange={set("event")}
          options={[
            { value: ALL, label: t("filters.allEvents") },
            ...EVENT_TYPES.map((key) => ({ value: key, label: tTestimonies(`events.${key}`) })),
          ]}
        />
        <Divider />
        <Filter
          label={t("filters.sort")}
          value={draft.sort}
          onChange={set("sort")}
          options={TESTIMONY_SORTS.map((key) => ({ value: key, label: t(`filters.sorts.${key}`) }))}
        />
        <button
          type="button"
          onClick={() => setDraft(initial)}
          className="flex items-center gap-1 justify-self-start rounded-sm text-[12px] leading-[18px] text-foreground outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 lg:ms-auto"
        >
          <Image src="/map/icons/reset-small.svg" alt="" width={12} height={12} />
          {t("filters.clear")}
        </button>
      </div>

      <div className="flex items-center gap-2 lg:w-[223.61px] lg:items-end">
        <button
          type="button"
          onClick={resetAll}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-filter-border bg-reset px-[13px] py-[11px] text-xs-1 leading-[19.5px] font-bold text-reset-foreground outline-none hover:bg-filter-border focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Image src="/map/icons/reset.svg" alt="" width={10} height={10} />
          {t("filters.reset")}
        </button>
        <button
          type="button"
          onClick={apply}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-apply px-4 py-2.5 text-xs-1 leading-[19.5px] font-bold text-primary-foreground shadow-raised outline-none hover:bg-apply-hover focus-visible:ring-3 focus-visible:ring-ring/50 lg:flex-none"
        >
          <Image src="/map/icons/search.svg" alt="" width={11} height={11} />
          {t("filters.apply")}
        </button>
      </div>
    </section>
  );
}

function Divider() {
  return <span aria-hidden className="hidden h-5 w-px shrink-0 bg-filter-divider lg:block" />;
}

type FilterProps = {
  icon?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
};

/** One inline dropdown: icon + 16px label, then the current value in 10px with a chevron. */
function Filter({ icon, label, value, onChange, options }: FilterProps) {
  return (
    <div className="flex items-center gap-1.5">
      {icon && <Image src={`/map/icons/${icon}.svg`} alt="" width={13} height={13} />}
      <span className="text-base font-medium whitespace-nowrap text-filter-label">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          size="sm"
          aria-label={label}
          className="h-[27.5px] w-auto gap-1 bg-transparent px-1 text-[10px] leading-[15px] font-normal text-muted-foreground shadow-none data-placeholder:text-muted-foreground data-[size=sm]:h-[27.5px] [&_svg]:size-3!"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
