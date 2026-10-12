import { useTranslations } from "next-intl";

import type { TestimonyPage } from "../schemas";
import { Pagination, type PagerHref } from "./pagination";
import { TestimonyCard } from "./testimony-card";

type RelatedVideosProps = {
  result: TestimonyPage;
  signedIn: boolean;
  /** Link to another page of the related list. */
  hrefFor: (page: number) => PagerHref;
  /** Which kind of testimony the row lists. */
  variant?: "video" | "audio" | "written";
};

/**
 * "شهادات وتوثيقات مرئية ذات صلة" (Figma node 209:12718, bottom): a hairline,
 * the heading with its line of copy, a row of five video cards and the pager.
 */
export function RelatedVideos({ result, signedIn, hrefFor, variant = "video" }: RelatedVideosProps) {
  const t = useTranslations("testimonies.video");
  if (result.items.length === 0) return null;

  return (
    <section aria-labelledby="related-videos" className="mt-12 flex flex-col border-t border-panel-divider pt-12">
      <header className="flex flex-col items-start gap-1">
        <h2 id="related-videos" className="text-display-2xl leading-tight font-bold text-foreground">
          {t(variant === "video" ? "relatedTitle" : `${variant}RelatedTitle`)}
        </h2>
        <p className="text-xs-1 leading-5 text-lead">
          {t(variant === "video" ? "relatedSubtitle" : `${variant}RelatedSubtitle`)}
        </p>
      </header>

      <div className="mt-6 grid gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {result.items.map((testimony) => (
          <TestimonyCard key={testimony.id} testimony={testimony} signedIn={signedIn} />
        ))}
      </div>

      <Pagination page={result.page} pageCount={result.pageCount} query={{}} hrefFor={hrefFor} />
    </section>
  );
}
