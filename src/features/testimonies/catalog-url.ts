import type { CatalogQuery } from "./schemas";

/** Page-less URL params for the testimonies page; defaults are left out so the URL stays short. */
export function catalogParams(query: Omit<CatalogQuery, "page">): Record<string, string> {
  const params: Record<string, string> = {};
  if (query.q) params.q = query.q;
  if (query.city.length) params.city = query.city.join(",");
  if (query.type.length) params.type = query.type.join(",");
  if (query.date !== "all") params.date = query.date;
  if (query.verification) params.verification = query.verification;
  if (query.sort !== "newest") params.sort = query.sort;
  return params;
}

/** The URL for the current filters with some of them changed; the page always goes back to 1. */
export function catalogHref(query: CatalogQuery, patch: Partial<Omit<CatalogQuery, "page">> = {}) {
  return { pathname: "/testimonies", query: catalogParams({ ...query, ...patch }) } as const;
}
