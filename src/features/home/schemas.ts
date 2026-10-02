import { z } from "zod";

/*
 * Shapes shared by the home page, its API route and (later) the database.
 * Stories are submitted by users; today they come from static fixtures
 * (data.ts) — only queries.ts changes when they move to Prisma.
 */

export const STORY_CATEGORIES = ["field", "urgent", "humanitarian", "environment"] as const;
export const storyCategorySchema = z.enum(STORY_CATEGORIES);
export type StoryCategory = z.infer<typeof storyCategorySchema>;

/** Filter chips on the home page (Figma "Component 2", node 185:1998), in display order. */
export const STORY_FILTERS = ["all", "field", "humanitarian", "urgent"] as const;
export const storyFilterSchema = z.enum(["all", ...STORY_CATEGORIES]);
export type StoryFilter = z.infer<typeof storyFilterSchema>;

/** Places a story can be tagged with (towns and areas, not the map governorates). */
export const PLACE_SLUGS = ["north-gaza", "gaza", "deir-al-balah", "khan-younis", "rafah", "jabalia"] as const;
export const placeSlugSchema = z.enum(PLACE_SLUGS);
export type PlaceSlug = z.infer<typeof placeSlugSchema>;

export const STORIES_DEFAULT_LIMIT = 5;
export const STORIES_MAX_LIMIT = 20;

/** `GET /api/stories?category=&limit=` — missing params fall back to defaults. */
export const storiesQuerySchema = z.object({
  category: storyFilterSchema.default("all"),
  limit: z.coerce.number().int().min(1).max(STORIES_MAX_LIMIT).default(STORIES_DEFAULT_LIMIT),
});
export type StoriesQuery = z.infer<typeof storiesQuerySchema>;

export type Story = {
  id: string;
  title: string;
  excerpt: string;
  /** Public image path or URL. */
  image: string;
  category: StoryCategory;
  place: PlaceSlug;
  /** ISO 8601. */
  publishedAt: string;
  views: number;
};
