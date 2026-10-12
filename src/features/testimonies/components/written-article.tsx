import Image from "next/image";

import type { WrittenMedia } from "../written";

/**
 * The text of a written testimony: a highlighted opening callout, the body,
 * a wide photo, a pull quote with the author's initial, and the closing
 * paragraphs.
 */
export function WrittenArticle({ media, author }: { media: WrittenMedia; author: string }) {
  const body = "text-base leading-8 text-muted-foreground";

  return (
    <article className="flex flex-col gap-6">
      <p className="rounded-lg border border-segment-active-border bg-segment-active p-6 text-display-lg leading-9 font-medium text-segment-active-foreground">
        {media.lead}
      </p>

      <div className="flex flex-col gap-4">
        {media.paragraphs.map((paragraph) => (
          <p key={paragraph} className={body}>
            {paragraph}
          </p>
        ))}
      </div>

      <div className="relative aspect-[1042/340] min-h-48 w-full overflow-hidden rounded-lg">
        <Image src={media.image} alt="" fill sizes="(min-width: 1280px) 1042px, 100vw" className="object-cover" />
      </div>

      <blockquote className="flex flex-col gap-4 rounded-lg border border-card-border/70 bg-card p-6 shadow-xs sm:p-8">
        <p className="text-display-xl leading-[1.6] font-bold text-foreground">{media.quote}</p>
        <footer className="flex items-center gap-2 text-xs-1 text-muted-foreground">
          <span
            aria-hidden
            className="flex size-6 items-center justify-center rounded-full bg-solid-action text-xs-2 font-bold text-primary-foreground"
          >
            {[...author][0]}
          </span>
          {author}
        </footer>
      </blockquote>

      <div className="flex flex-col gap-4">
        {media.afterQuote.map((paragraph) => (
          <p key={paragraph} className={body}>
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
}
