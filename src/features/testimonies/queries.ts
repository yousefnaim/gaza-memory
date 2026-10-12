import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { CITY_SLUGS, type CitySlug } from "@/lib/governorates";

import {
  CATALOG_PAGE_SIZE,
  DATE_RANGES,
  TESTIMONY_TYPES,
  type CatalogQuery,
  type CatalogResult,
  type DateRange,
  type EventType,
  type Testimony,
  type TestimonyDetail,
  type TestimonyPage,
  type TestimonySort,
  type TestimonyType,
  type TestimoniesQuery,
  type Verification,
} from "./schemas";

/** Read side of the testimonies: the map list, `/api/testimonies` and the testimonies page. */

export type TestimonyFilters = {
  q?: string;
  city?: readonly CitySlug[];
  type?: readonly TestimonyType[];
  event?: readonly EventType[];
  date?: DateRange;
  verification?: Verification;
};

type Facet = "city" | "type" | "date";

const ORDER: Record<TestimonySort, Prisma.TestimonyOrderByWithRelationInput[]> = {
  newest: [{ occurredAt: "desc" }, { id: "asc" }],
  oldest: [{ occurredAt: "asc" }, { id: "asc" }],
  "most-viewed": [{ views: "desc" }, { occurredAt: "desc" }, { id: "asc" }],
};

const utc = (year: number) => new Date(Date.UTC(year, 0, 1));

function dateWhere(range: DateRange): Prisma.DateTimeFilter | undefined {
  switch (range) {
    case "2024-2025":
      return { gte: utc(2024), lt: utc(2026) };
    case "2023":
      return { gte: utc(2023), lt: utc(2024) };
    case "before-2023":
      return { lt: utc(2023) };
    default:
      return undefined;
  }
}

/** `skip` leaves one facet's own filter out, so its counts show what choosing each option would give. */
function buildWhere(filters: TestimonyFilters, skip?: Facet): Prisma.TestimonyWhereInput {
  const where: Prisma.TestimonyWhereInput = { status: "PUBLISHED" };

  if (filters.q) {
    const contains = { contains: filters.q, mode: "insensitive" as const };
    where.OR = [{ title: contains }, { excerpt: contains }, { body: contains }, { authorName: contains }];
  }
  if (skip !== "city" && filters.city?.length) where.governorate = { in: [...filters.city] };
  if (skip !== "type" && filters.type?.length) where.type = { in: [...filters.type] };
  if (filters.event?.length) where.event = { in: [...filters.event] };
  if (filters.verification) where.verification = filters.verification;
  if (skip !== "date" && filters.date) {
    const occurredAt = dateWhere(filters.date);
    if (occurredAt) where.occurredAt = occurredAt;
  }
  return where;
}

function include(viewerId?: string) {
  return {
    bookmarks: viewerId ? { where: { userId: viewerId }, select: { userId: true } } : (false as const),
  } satisfies Prisma.TestimonyInclude;
}

type Row = Prisma.TestimonyGetPayload<{ include: ReturnType<typeof include> }>;

function toTestimony(row: Row): Testimony {
  return {
    id: row.id,
    title: row.title,
    excerpt: row.excerpt,
    image: row.image,
    type: row.type as Testimony["type"],
    event: row.event as Testimony["event"],
    governorate: row.governorate as Testimony["governorate"],
    place: row.place as Testimony["place"],
    occurredAt: row.occurredAt.toISOString(),
    durationSec: row.durationSec,
    views: row.views,
    verification: row.verification as Testimony["verification"],
    featured: row.featured,
    fromJournalist: row.fromJournalist,
    authorName: row.authorName,
    bookmarked: Array.isArray(row.bookmarks) && row.bookmarks.length > 0,
  };
}

async function pageOf(
  where: Prisma.TestimonyWhereInput,
  sort: TestimonySort,
  requested: number,
  pageSize: number,
  viewerId?: string,
): Promise<TestimonyPage> {
  const total = await db.testimony.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(requested, pageCount);
  const rows = await db.testimony.findMany({
    where,
    orderBy: ORDER[sort],
    skip: (current - 1) * pageSize,
    take: pageSize,
    include: include(viewerId),
  });
  return { items: rows.map(toTestimony), total, page: current, pageCount };
}

/** Filtered, sorted and paginated testimonies for the map and the API; `page` is clamped to the last page. */
export async function getTestimonies(
  { city, type, event, sort, page, pageSize }: TestimoniesQuery,
  viewerId?: string,
): Promise<TestimonyPage> {
  const where = buildWhere({
    city: city ? [city] : undefined,
    type: type ? [type] : undefined,
    event: event ? [event] : undefined,
  });
  return pageOf(where, sort, page, pageSize, viewerId);
}

function counts<K extends string>(groups: Record<string, unknown>[], keys: readonly K[], field: string) {
  return Object.fromEntries(
    keys.map((key) => {
      const group = groups.find((g) => g[field] === key) as { _count: { _all: number } } | undefined;
      return [key, group?._count._all ?? 0];
    }),
  ) as Record<K, number>;
}

/** The testimonies page: featured story, one page of cards, and the sidebar counts. */
export async function getCatalog(query: CatalogQuery, viewerId?: string): Promise<CatalogResult> {
  const filters: TestimonyFilters = {
    q: query.q,
    city: query.city,
    type: query.type,
    date: query.date,
    verification: query.verification,
  };
  const base = buildWhere(filters);

  const featuredRow = await db.testimony.findFirst({
    where: { ...base, featured: true },
    orderBy: ORDER.newest,
    include: include(viewerId),
  });
  const featured = featuredRow ? toTestimony(featuredRow) : null;

  // The featured story is shown above the grid, so the grid leaves it out.
  const gridWhere: Prisma.TestimonyWhereInput = featured ? { AND: [base, { id: { not: featured.id } }] } : base;

  const [result, cityGroups, typeGroups, cityAll, typeAll, ...dateCounts] = await Promise.all([
    pageOf(gridWhere, query.sort, query.page, CATALOG_PAGE_SIZE, viewerId),
    db.testimony.groupBy({ by: ["governorate"], where: buildWhere(filters, "city"), _count: { _all: true } }),
    db.testimony.groupBy({ by: ["type"], where: buildWhere(filters, "type"), _count: { _all: true } }),
    db.testimony.count({ where: buildWhere(filters, "city") }),
    db.testimony.count({ where: buildWhere(filters, "type") }),
    ...DATE_RANGES.map((range) => {
      const where = buildWhere(filters, "date");
      const occurredAt = dateWhere(range);
      return db.testimony.count({ where: occurredAt ? { ...where, occurredAt } : where });
    }),
  ]);

  return {
    ...result,
    total: result.total + (featured ? 1 : 0),
    featured,
    facets: {
      city: { all: cityAll, ...counts(cityGroups, CITY_SLUGS, "governorate") },
      type: { all: typeAll, ...counts(typeGroups, TESTIMONY_TYPES, "type") },
      date: Object.fromEntries(DATE_RANGES.map((range, i) => [range, dateCounts[i]])) as Record<DateRange, number>,
    },
  };
}

/** One published testimony with its full text, or null. */
export async function getTestimony(id: string, viewerId?: string): Promise<TestimonyDetail | null> {
  const row = await db.testimony.findFirst({ where: { id, status: "PUBLISHED" }, include: include(viewerId) });
  return row ? { ...toTestimony(row), body: row.body } : null;
}

export const RELATED_PAGE_SIZE = 5;

/** Other testimonies of the same type, five to a page, for the "related" row under a testimony. */
export async function getRelated(
  type: TestimonyType,
  excludeId: string,
  requestedPage: number,
  viewerId?: string,
): Promise<TestimonyPage> {
  const where: Prisma.TestimonyWhereInput = { status: "PUBLISHED", type, id: { not: excludeId } };
  const total = await db.testimony.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / RELATED_PAGE_SIZE));
  const page = Math.min(Math.max(requestedPage, 1), pageCount);
  const rows = await db.testimony.findMany({
    where,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    skip: (page - 1) * RELATED_PAGE_SIZE,
    take: RELATED_PAGE_SIZE,
    include: include(viewerId),
  });
  return { items: rows.map(toTestimony), total, page, pageCount };
}

/** The viewer's saved testimonies, newest save first, optionally filtered by a search text. */
export async function getSavedTestimonies(userId: string, q?: string): Promise<Testimony[]> {
  const contains = q ? { contains: q, mode: "insensitive" as const } : undefined;
  const rows = await db.bookmark.findMany({
    where: {
      userId,
      testimony: {
        status: "PUBLISHED",
        ...(contains ? { OR: [{ title: contains }, { excerpt: contains }, { authorName: contains }] } : {}),
      },
    },
    orderBy: { createdAt: "desc" },
    include: { testimony: true },
  });
  return rows.map(({ testimony }) => ({ ...toTestimony({ ...testimony, bookmarks: [] }), bookmarked: true }));
}
