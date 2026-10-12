import Image from "next/image";
import type { ComponentProps } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

/** Page numbers to show: everything up to 7 pages, otherwise first/last around the current window. */
export function pageItems(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "gap", pageCount];
  if (page >= pageCount - 3) return [1, "gap", ...Array.from({ length: 5 }, (_, i) => pageCount - 4 + i)];
  return [1, "gap", page - 1, page, page + 1, "gap", pageCount];
}

const box =
  "flex size-9 items-center justify-center rounded-sm border border-pager-border bg-card text-[12px] leading-4 font-medium text-pager-foreground outline-none tabular hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50";

export type PagerHref = ComponentProps<typeof Link>["href"];

type PaginationProps = {
  page: number;
  pageCount: number;
  /** Applied filters, kept on every page link. */
  query: Record<string, string>;
  /** Route the links point at (default: the map page). */
  pathname?: "/map" | "/testimonies";
  /** Overrides `pathname` + `query` for routes with params (e.g. a testimony page). */
  hrefFor?: (page: number) => PagerHref;
};

/** Figma "Nav - ترقيم الصفحات" (node 209:11972): 36px squares at the end edge, current page filled. */
export function Pagination({ page, pageCount, query, pathname = "/map", hrefFor }: PaginationProps) {
  const t = useTranslations("map.pagination");
  if (pageCount <= 1) return null;

  const href = (p: number) => hrefFor?.(p) ?? { pathname, query: p === 1 ? query : { ...query, page: String(p) } };

  return (
    <nav aria-label={t("label")} className="mt-6 flex items-center justify-end gap-1.5 pt-6 pb-2">
      {page > 1 ? (
        <Link href={href(page - 1)} scroll={false} aria-label={t("previous")} className={box}>
          <Image src="/map/icons/chevron-right.svg" alt="" width={5} height={9} className="ltr:-scale-x-100" />
        </Link>
      ) : (
        <span aria-hidden className={`${box} opacity-50`}>
          <Image src="/map/icons/chevron-right.svg" alt="" width={5} height={9} className="ltr:-scale-x-100" />
        </span>
      )}

      {pageItems(page, pageCount).map((item, i) =>
        item === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-[12px] leading-4 text-pager-muted">
            ...
          </span>
        ) : item === page ? (
          <span
            key={item}
            aria-current="page"
            aria-label={t("page", { page: item })}
            className="flex size-9 items-center justify-center rounded-sm bg-pager-active text-[12px] leading-4 text-primary-foreground tabular shadow-raised"
          >
            {item}
          </span>
        ) : (
          <Link key={item} href={href(item)} scroll={false} aria-label={t("page", { page: item })} className={box}>
            {item}
          </Link>
        ),
      )}

      {page < pageCount ? (
        <Link href={href(page + 1)} scroll={false} aria-label={t("next")} className={box}>
          <Image src="/map/icons/chevron-left.svg" alt="" width={5} height={9} className="ltr:-scale-x-100" />
        </Link>
      ) : (
        <span aria-hidden className={`${box} opacity-50`}>
          <Image src="/map/icons/chevron-left.svg" alt="" width={5} height={9} className="ltr:-scale-x-100" />
        </span>
      )}
    </nav>
  );
}
