import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SiteFooter } from "@/components/layout/site-footer";
import { CtaBanner } from "@/components/shared/cta-banner";
import { Leaf } from "@/components/shared/leaf";
import { AppHeader } from "@/features/auth/components/app-header";
import { catalogParams } from "@/features/testimonies/catalog-url";
import { CatalogCard } from "@/features/testimonies/components/catalog-card";
import { CatalogHero } from "@/features/testimonies/components/catalog-hero";
import { FeaturedStory } from "@/features/testimonies/components/featured-story";
import { FiltersSidebar } from "@/features/testimonies/components/filters-sidebar";
import { Pagination } from "@/features/testimonies/components/pagination";
import { ResultsBar } from "@/features/testimonies/components/results-bar";
import { getCatalog } from "@/features/testimonies/queries";
import { catalogSearchParamsSchema } from "@/features/testimonies/schemas";
import { routing, type Locale } from "@/i18n/routing";
import { getViewer } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/[locale]/testimonies">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "testimonies.catalog.meta",
  });
  return { title: t("title"), description: t("description") };
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/**
 * Testimonies page — Figma "الشهادات" (node 203:10298): hero with search and
 * quick filters, result count and sorting, the filters sidebar, the featured
 * story and the card grid. Everything the visitor picks lives in the URL
 * (`?q=&city=&type=&date=&verification=&sort=&page=`).
 */
export default async function TestimoniesPage({ params, searchParams }: PageProps<"/[locale]/testimonies">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale); // validated by the [locale] layout

  const raw = await searchParams;
  const query = catalogSearchParamsSchema.parse({
    q: first(raw.q),
    city: first(raw.city),
    type: first(raw.type),
    date: first(raw.date),
    verification: first(raw.verification),
    sort: first(raw.sort),
    page: first(raw.page),
  });

  const viewer = await getViewer();
  const [catalog, t, tCta] = await Promise.all([
    getCatalog(query, viewer?.id),
    getTranslations("testimonies.catalog"),
    getTranslations("home.cta"),
  ]);
  const signedIn = !!viewer;
  const showFeatured = catalog.featured && catalog.page === 1;

  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col overflow-x-clip bg-page">
        <CatalogHero query={query} />

        <div className="relative mx-4 flex flex-col gap-8 py-10 lg:mx-[37px] lg:px-8">
          <Leaf className="-start-8 top-[207px]" />
          <Leaf className="-end-12 top-[813px]" />
          <ResultsBar query={query} total={catalog.total} />

          <div className="grid gap-8 md:grid-cols-[250px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[373px_minmax(0,1fr)]">
            <div className="md:self-start">
              <FiltersSidebar query={query} facets={catalog.facets} />
            </div>

            <div className="flex min-w-0 flex-col gap-8">
              {showFeatured && <FeaturedStory testimony={catalog.featured!} />}

              {catalog.items.length === 0 && !showFeatured ? (
                <div className="flex flex-col items-center gap-1 py-16 text-center">
                  <p className="text-base font-bold text-strong-foreground">{t("empty")}</p>
                  <p className="text-xs-1 text-description">{t("emptyHint")}</p>
                </div>
              ) : (
                <div className="grid gap-5 min-[560px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {catalog.items.map((testimony) => (
                    <CatalogCard key={testimony.id} testimony={testimony} signedIn={signedIn} />
                  ))}
                </div>
              )}

              <Pagination
                page={catalog.page}
                pageCount={catalog.pageCount}
                query={catalogParams(query)}
                pathname="/testimonies"
              />
            </div>
          </div>
        </div>

        <div className="mt-16 lg:mt-[42px]">
          <CtaBanner title={tCta("title")} body={tCta("body")} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
