import { z } from "zod";

/** Gaza Strip governorates on the interactive map, north to south (shared by the map and testimonies). */
export const CITY_SLUGS = ["north-gaza", "gaza", "middle", "khan-younis", "rafah"] as const;
export const citySlugSchema = z.enum(CITY_SLUGS);
export type CitySlug = z.infer<typeof citySlugSchema>;
