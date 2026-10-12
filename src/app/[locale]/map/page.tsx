import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SiteFooter } from "@/components/layout/site-footer";
import { CtaBanner } from "@/components/shared/cta-banner";
import { AppHeader } from "@/features/auth/components/app-header";
import { MapBanner } from "@/features/map/components/map-banner";
import { MapExplorer } from "@/features/map/components/map-explorer";
import { getCityStats, getMapOverview } from "@/features/map/queries";
import { FiltersBar } from "@/features/testimonies/components/filters-bar";
import { TestimonyGrid } from "@/features/testimonies/components/testimony-grid";
import { getTestimonies } from "@/features/testimonies/queries";
import { testimoniesSearchParamsSchema } from "@/features/testimonies/schemas";
import { routing, type Locale } from "@/i18n/routing";
import { getViewer } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/[locale]/map">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "map.meta",
  });
  return { title: t("title") };
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/**
 * Map page — Figma "الخريطة" (node 201:7399): banner, filters, the map canvas
 * and the testimonies of the selected city. Filters, the city and the page
 * live in the URL (`?city=&type=&event=&sort=&page=`).
 */
export default async function MapPage({ params, searchParams }: PageProps<"/[locale]/map">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale); // validated by the [locale] layout

  const raw = await searchParams;
  const query = testimoniesSearchParamsSchema.parse({
    city: first(raw.city),
    type: first(raw.type),
    event: first(raw.event),
    sort: first(raw.sort),
    page: first(raw.page),
  });

  const viewer = await getViewer();
  const [overview, cities, result, t] = await Promise.all([
    getMapOverview(),
    getCityStats(),
    getTestimonies(query, viewer?.id),
    getTranslations("map.cta"),
  ]);

  // Applied filters, carried on pagination links (page itself is added per link).
  const applied: Record<string, string> = {};
  for (const key of ["city", "type", "event"] as const) {
    const value = query[key];
    if (value) applied[key] = value;
  }
  if (query.sort !== "newest") applied.sort = query.sort;

  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col overflow-x-clip bg-page">
        <MapBanner />
        <div className="mx-auto mt-2.5 flex w-full max-w-[1633px] flex-col gap-6 px-4 py-6 lg:px-8">
          <FiltersBar key={JSON.stringify(applied)} {...applied} sort={query.sort} />
          <MapExplorer cities={cities} overview={overview} city={query.city} />
          <TestimonyGrid result={result} citySelected={!!query.city} query={applied} signedIn={!!viewer} />
        </div>
        <div className="mt-16 lg:mt-[138px]">
          <CtaBanner title={t("title")} body={t("body")} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
