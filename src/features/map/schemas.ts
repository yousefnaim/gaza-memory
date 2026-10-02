import type { CitySlug } from "@/lib/governorates";

export { CITY_SLUGS, citySlugSchema, type CitySlug } from "@/lib/governorates";

/*
 * Governorate stats and the "إجمالي" totals shown on the home map and the map
 * page. An admin manages them later; today they come from data.ts — only
 * queries.ts changes when they move to the database.
 */

export type CityStat = {
  slug: CitySlug;
  /** Admin-written blurb for the city inspection card, in both languages. */
  description: { ar: string; en: string };
  /** Public image path or URL. */
  image: string;
  /** Home map "ملخص المشهد". */
  reportsToday: number;
  casualties: number;
  /** 0–100. */
  destructionPct: number;
  testimonies: number;
  /** Map page inspection card tiles. */
  visualMaterials: number;
  incidents: number;
  stories: number;
  /**
   * Where the pin's tip sits on the map image, as fractions of its width and
   * height (0–1). Admin-editable later.
   */
  pin: { x: number; y: number };
};

/** The "إجمالي" card on the map page. */
export type MapOverview = {
  testimonies: number;
  visualMaterials: number;
  /** 0–100. */
  destructionPct: number;
  casualties: number;
};
