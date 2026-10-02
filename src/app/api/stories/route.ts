import type { NextRequest } from "next/server";

import { getLatestStories } from "@/features/home/queries";
import { storiesQuerySchema } from "@/features/home/schemas";

/** Latest documented stories: `GET /api/stories?category=all|field|urgent|humanitarian|environment&limit=1-20`. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = storiesQuerySchema.safeParse({
    category: params.get("category") ?? undefined,
    limit: params.get("limit") ?? undefined,
  });
  if (!query.success) {
    return Response.json({ error: "Invalid query", issues: query.error.issues }, { status: 400 });
  }

  return Response.json({ stories: await getLatestStories(query.data) });
}
