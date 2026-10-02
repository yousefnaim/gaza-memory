import Image from "next/image";
import { useTranslations } from "next-intl";

import type { TestimonyPage } from "../schemas";
import { Pagination } from "./pagination";
import { TestimonyCard } from "./testimony-card";

type TestimonyGridProps = {
  result: TestimonyPage;
  /** A city is selected on the map: "أحداث هذه المدينة"; otherwise all cities. */
  citySelected: boolean;
  query: Record<string, string>;
  signedIn: boolean;
};

/**
 * Figma "FeaturedCitiesSection" (node 203:8149) and the two rows of five cards
 * below it (nodes 203:9434 / 209:11615), then the pagination.
 */
export function TestimonyGrid({ result, citySelected, query, signedIn }: TestimonyGridProps) {
  const t = useTranslations("map.events");

  return (
    <section aria-labelledby="events-title" className="flex flex-col">
      <header className="flex flex-col items-start gap-1 pt-4">
        <h2
          id="events-title"
          className="flex items-center gap-2 text-display-xl leading-[38px] font-bold text-strong-foreground"
        >
          <Image src="/map/icons/section.svg" alt="" width={14} height={14} />
          {citySelected ? t("title") : t("allTitle")}
        </h2>
        <p className="text-xs-1 leading-5 text-description">{t("subtitle")}</p>
      </header>

      {result.items.length === 0 ? (
        <p className="py-16 text-center text-base text-meta">{t("empty")}</p>
      ) : (
        <div className="mt-6 grid gap-x-[23px] gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {result.items.map((testimony) => (
            <TestimonyCard key={testimony.id} testimony={testimony} signedIn={signedIn} />
          ))}
        </div>
      )}

      <Pagination page={result.page} pageCount={result.pageCount} query={query} />
    </section>
  );
}
