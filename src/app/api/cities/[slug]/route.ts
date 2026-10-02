import { getCityStat } from "@/features/map/queries";
import { citySlugSchema } from "@/lib/governorates";

/** Stats for one governorate: `GET /api/cities/khan-younis`. */
export async function GET(_request: Request, ctx: RouteContext<"/api/cities/[slug]">) {
  const slug = citySlugSchema.safeParse((await ctx.params).slug);
  const city = slug.success ? await getCityStat(slug.data) : null;
  if (!city) return Response.json({ error: "Not found" }, { status: 404 });

  return Response.json({ city });
}
