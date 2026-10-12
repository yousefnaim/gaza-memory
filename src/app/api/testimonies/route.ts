import type { NextRequest } from "next/server";

import { getTestimonies } from "@/features/testimonies/queries";
import { getViewer } from "@/lib/session";
import { testimoniesQuerySchema } from "@/features/testimonies/schemas";

/**
 * Testimonies under the map:
 * `GET /api/testimonies?city=&type=&event=&sort=newest|oldest|most-viewed&page=&pageSize=1-24`.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = testimoniesQuerySchema.safeParse(
    Object.fromEntries(
      ["city", "type", "event", "sort", "page", "pageSize"].map((k) => [k, params.get(k) ?? undefined]),
    ),
  );
  if (!query.success) {
    return Response.json({ error: "Invalid query", issues: query.error.issues }, { status: 400 });
  }

  const viewer = await getViewer();
  return Response.json(await getTestimonies(query.data, viewer?.id));
}
