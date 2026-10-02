import { getMapOverview } from "@/features/map/queries";

/** The admin "إجمالي" totals shown on the map page. */
export async function GET() {
  return Response.json({ overview: await getMapOverview() });
}
