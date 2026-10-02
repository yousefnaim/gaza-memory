import "server-only";

import { TESTIMONY_FIXTURES } from "./data";
import type { TestimoniesQuery, Testimony, TestimonyPage } from "./schemas";

/*
 * Read side of the testimonies list. Backed by static fixtures for now; swap
 * the body for a Prisma query (where / orderBy / skip / take) when
 * testimonies move to the database — the signature and return shape stay the
 * same.
 */

const ORDER: Record<TestimoniesQuery["sort"], (a: Testimony, b: Testimony) => number> = {
  newest: (a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt),
  oldest: (a, b) => Date.parse(a.occurredAt) - Date.parse(b.occurredAt),
  "most-viewed": (a, b) => b.views - a.views,
};

/** Filtered, sorted and paginated testimonies; `page` is clamped to the last page. */
export async function getTestimonies({
  city,
  type,
  event,
  sort,
  page,
  pageSize,
}: TestimoniesQuery): Promise<TestimonyPage> {
  const matching = TESTIMONY_FIXTURES.filter(
    (t) => (!city || t.governorate === city) && (!type || t.type === type) && (!event || t.event === event),
  ).toSorted(ORDER[sort]);

  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
  const current = Math.min(page, pageCount);
  return {
    items: matching.slice((current - 1) * pageSize, current * pageSize),
    total: matching.length,
    page: current,
    pageCount,
  };
}
