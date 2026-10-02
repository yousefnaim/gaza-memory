import "server-only";

import { CITY_FIXTURES, MAP_OVERVIEW } from "./data";
import { CITY_SLUGS, type CitySlug, type CityStat, type MapOverview } from "./schemas";

/*
 * Read side of the map. Backed by static values for now; swap the bodies for
 * Prisma queries once an admin manages these numbers — the signatures and
 * return shapes stay the same.
 */

/** The admin-maintained "إجمالي" totals. */
export async function getMapOverview(): Promise<MapOverview> {
  return MAP_OVERVIEW;
}

/** Stats for every governorate on the map, north to south. */
export async function getCityStats(): Promise<CityStat[]> {
  return CITY_SLUGS.map((slug) => CITY_FIXTURES[slug]);
}

export async function getCityStat(slug: CitySlug): Promise<CityStat | null> {
  return CITY_FIXTURES[slug] ?? null;
}
