"use client";

import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";

import { catalogHref } from "../catalog-url";
import { TESTIMONY_SORTS, type CatalogQuery, type TestimonySort } from "../schemas";

/**
 * "Top Bar: Result count & Sorting" (Figma node 207:10785): the sort dropdown
 * at the start, the number of matching testimonies at the end, a hairline below.
 */
export function ResultsBar({ query, total }: { query: CatalogQuery; total: number }) {
  const t = useTranslations("testimonies.catalog");
  const format = useFormatter();
  const router = useRouter();

  return (
    <div className="flex items-center justify-between border-b border-filter-border pb-[25px]">
      <div className="flex items-center gap-3">
        <span className="text-xs-1 leading-[19.5px] whitespace-nowrap text-description">{t("sort.label")}</span>
        <Select
          value={query.sort}
          onValueChange={(value) =>
            router.push(catalogHref(query, { sort: value as TestimonySort }), { scroll: false })
          }
        >
          <SelectTrigger
            aria-label={t("sort.label")}
            className="h-10 gap-2 rounded-lg border-filter-border bg-card px-3 text-xs-1 font-medium text-foreground shadow-none"
          >
            <Image src="/testimonies/icons/sort.svg" alt="" width={18} height={18} />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TESTIMONY_SORTS.map((sort) => (
              <SelectItem key={sort} value={sort}>
                {t(`sort.${sort}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="flex items-center gap-2" aria-live="polite">
        <span className="text-display-lg leading-[30px] font-bold text-strong-foreground tabular">
          {format.number(total, { numberingSystem: "latn" })}
        </span>
        <span className="text-xs-1 leading-[19.5px] font-medium text-subtle-foreground">{t("count")}</span>
      </p>
    </div>
  );
}
