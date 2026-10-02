import { z } from "zod";

import { citySlugSchema, type CitySlug } from "@/lib/governorates";

/*
 * Testimonies listed under the map ("أحداث هذه المدينة"). Users submit them;
 * today they come from static fixtures (data.ts) — only queries.ts changes
 * when they move to the database.
 */

/** "نوع التوثيق" filter options, in display order. */
export const TESTIMONY_TYPES = ["personal", "video", "audio", "photo", "report"] as const;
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
};

export type TestimonyPage = {
  items: Testimony[];
  total: number;
  /** Clamped to the last page. */
  page: number;
  pageCount: number;
};
