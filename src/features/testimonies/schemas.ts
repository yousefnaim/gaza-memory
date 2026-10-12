import { z } from "zod";

import { CITY_SLUGS, citySlugSchema, type CitySlug } from "@/lib/governorates";

/*
 * Testimonies: listed under the map ("أحداث هذه المدينة") and on the
 * testimonies page. Rows live in the database (prisma `Testimony`); the
 * slug-like fields below are validated here, not by the database.
 */

/** "نوع التوثيق" filter options, in display order. */
export const TESTIMONY_TYPES = ["personal", "video", "audio", "photo", "report", "text"] as const;
export const testimonyTypeSchema = z.enum(TESTIMONY_TYPES);
export type TestimonyType = z.infer<typeof testimonyTypeSchema>;

/** "نوع الحدث" filter options, in display order. */
export const EVENT_TYPES = ["bombing", "displacement", "siege", "loss", "daily-life"] as const;
export const eventTypeSchema = z.enum(EVENT_TYPES);
export type EventType = z.infer<typeof eventTypeSchema>;

/** "الترتيب" options, in display order. */
export const TESTIMONY_SORTS = ["newest", "oldest", "most-viewed"] as const;
export const testimonySortSchema = z.enum(TESTIMONY_SORTS);
export type TestimonySort = z.infer<typeof testimonySortSchema>;

/** Neighbourhoods and camps a testimony can be tagged with. */
export const TESTIMONY_PLACES = [
  "gaza-city",
  "shujaiya",
  "north-gaza",
  "beit-lahia",
  "bureij",
  "khan-younis",
  "rafah",
] as const;
export type TestimonyPlace = (typeof TESTIMONY_PLACES)[number];

/** Two rows of five cards, as in Figma. */
export const TESTIMONIES_PAGE_SIZE = 10;
export const TESTIMONIES_MAX_PAGE_SIZE = 24;

/** `GET /api/testimonies` — strict: unknown values are a 400. */
export const testimoniesQuerySchema = z.object({
  city: citySlugSchema.optional(),
  type: testimonyTypeSchema.optional(),
  event: eventTypeSchema.optional(),
  sort: testimonySortSchema.default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(TESTIMONIES_MAX_PAGE_SIZE).default(TESTIMONIES_PAGE_SIZE),
});
export type TestimoniesQuery = z.infer<typeof testimoniesQuerySchema>;

/**
 * The map page URL (`/map?city=&type=&event=&sort=&page=`) — lenient: a bad
 * value is dropped instead of breaking the page.
 */
export const testimoniesSearchParamsSchema = z.object({
  city: citySlugSchema.optional().catch(undefined),
  type: testimonyTypeSchema.optional().catch(undefined),
  event: eventTypeSchema.optional().catch(undefined),
  sort: testimonySortSchema.catch("newest"),
  page: z.coerce.number().int().min(1).catch(1),
  pageSize: z.literal(TESTIMONIES_PAGE_SIZE).catch(TESTIMONIES_PAGE_SIZE),
});

/** "مستوى التحقق" filter options. */
export const VERIFICATION_LEVELS = ["verified", "pending"] as const;
export const verificationSchema = z.enum(VERIFICATION_LEVELS);
export type Verification = z.infer<typeof verificationSchema>;

/** "التاريخ" filter options on the testimonies page (by the date of the event). */
export const DATE_RANGES = ["all", "2024-2025", "2023", "before-2023"] as const;
export const dateRangeSchema = z.enum(DATE_RANGES);
export type DateRange = z.infer<typeof dateRangeSchema>;

/** Four columns × two rows, as in Figma (the featured story sits above them). */
export const CATALOG_PAGE_SIZE = 8;

/** Comma-separated list (`?city=gaza,rafah`) → the valid, de-duplicated values; anything else is dropped. */
function listOf<const T extends readonly [string, ...string[]]>(allowed: T) {
  return z.preprocess(
    (value) => (typeof value === "string" ? value.split(",") : Array.isArray(value) ? value : []),
    z
      .array(z.unknown())
      .transform((items) => [...new Set(items.filter((item): item is T[number] => allowed.includes(item as string)))]),
  );
}

/**
 * The testimonies page URL
 * (`/testimonies?q=&city=&type=&date=&verification=&sort=&page=`) — lenient: a
 * bad value is dropped instead of breaking the page.
 */
export const catalogSearchParamsSchema = z.object({
  q: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => value || undefined)
    .catch(undefined),
  city: listOf(CITY_SLUGS),
  type: listOf(TESTIMONY_TYPES),
  date: dateRangeSchema.catch("all"),
  verification: verificationSchema.optional().catch(undefined),
  sort: testimonySortSchema.catch("newest"),
  page: z.coerce.number().int().min(1).catch(1),
});
export type CatalogQuery = z.infer<typeof catalogSearchParamsSchema>;

export type Testimony = {
  id: string;
  title: string;
  excerpt: string;
  /** Public image path or URL. */
  image: string;
  type: TestimonyType;
  event: EventType;
  governorate: CitySlug;
  place: TestimonyPlace;
  /** ISO 8601 date of the event. */
  occurredAt: string;
  /** Recording length for video / audio / recorded testimonies. */
  durationSec: number | null;
  views: number;
  verification: Verification;
  featured: boolean;
  /** Written by a journalist: the card shows the "PRESS" tag. */
  fromJournalist: boolean;
  authorName: string;
  /** Saved by the signed-in viewer. */
  bookmarked: boolean;
};

/** A single testimony with its full text, for the detail page. */
export type TestimonyDetail = Testimony & { body: string };

export type TestimonyPage = {
  items: Testimony[];
  total: number;
  /** Clamped to the last page. */
  page: number;
  pageCount: number;
};

/** `toggleBookmark` input. */
export const toggleBookmarkSchema = z.object({ testimonyId: z.string().min(1).max(64) });

/** Counts next to each sidebar option, computed with every other filter applied. */
export type CatalogFacets = {
  city: Record<CitySlug | "all", number>;
  type: Record<TestimonyType | "all", number>;
  date: Record<DateRange, number>;
};

export type CatalogResult = TestimonyPage & {
  /** Shown above the grid; included in `total`. */
  featured: Testimony | null;
  facets: CatalogFacets;
};
