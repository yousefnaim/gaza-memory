import { getCityStats } from "@/features/map/queries";

/** Stats for every governorate on the interactive map. */
export async function GET() {
  return Response.json({ cities: await getCityStats() });
}
