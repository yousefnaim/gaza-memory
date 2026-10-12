import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import { SiteFooter } from "@/components/layout/site-footer";
import { CtaBanner } from "@/components/shared/cta-banner";
import { AppHeader } from "@/features/auth/components/app-header";
import { BookmarkButton } from "@/features/testimonies/components/bookmark-button";
import { WrittenArticle } from "@/features/testimonies/components/written-article";
import { getWrittenMedia } from "@/features/testimonies/written";
import { AudioHero } from "@/features/testimonies/components/audio-hero";
import { AudioPlayer } from "@/features/testimonies/components/audio-player";
import { RelatedVideos } from "@/features/testimonies/components/related-videos";
import { SourceCard } from "@/features/testimonies/components/source-card";
import { VideoProvider } from "@/features/testimonies/components/video-context";
import { VideoHeader } from "@/features/testimonies/components/video-header";
import { SummaryPanel, TranscriptPanel } from "@/features/testimonies/components/video-panels";
import { VideoPlayer } from "@/features/testimonies/components/video-player";
import { getRelated, getTestimony } from "@/features/testimonies/queries";
import { getAudioMedia } from "@/features/testimonies/audio";
import { getVideoMedia } from "@/features/testimonies/video";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { getViewer } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/[locale]/testimonies/[id]">): Promise<Metadata> {
  const { id } = await params;
  const testimony = await getTestimony(id);
  return testimony ? { title: testimony.title, description: testimony.excerpt } : {};
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/**
 * Testimony page. Video testimonies follow the Figma video page: player,
 * header, field summary and synced transcript, then related videos. Other
 * kinds show the photo, who told it and the full text.
 */
export default async function TestimonyPage({ params, searchParams }: PageProps<"/[locale]/testimonies/[id]">) {
  const { locale, id } = await params;
  setRequestLocale((hasLocale(routing.locales, locale) ? locale : routing.defaultLocale) as Locale);

  const viewer = await getViewer();
  const testimony = await getTestimony(id, viewer?.id);
  if (!testimony) notFound();

  const [t, tCta, format] = await Promise.all([
    getTranslations("testimonies"),
    getTranslations("home.cta"),
    getFormatter(),
  ]);

  const bookmark = (
    <BookmarkButton
      testimonyId={testimony.id}
      signedIn={!!viewer}
      saved={testimony.bookmarked}
      next={`/testimonies/${testimony.id}`}
    />
  );
  const video = getVideoMedia(testimony.id, testimony.type);
  const audio = getAudioMedia(testimony.id, testimony.type);
  const written = getWrittenMedia(testimony.id, testimony.type);

  if (written) {
    const raw = await searchParams;
    const requested = Number.parseInt(first(raw.page) ?? "1", 10);
    const related = await getRelated("text", testimony.id, Number.isFinite(requested) ? requested : 1, viewer?.id);

    return (
      <>
        <AppHeader />
        <main className="flex flex-1 flex-col overflow-x-clip bg-page">
          <AudioHero testimony={testimony} tag="writtenTag" />

          <div className="mx-4 flex flex-col gap-8 pt-8 pb-12 lg:mx-[37px] lg:px-8">
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="min-w-0 xl:col-span-8">
                <WrittenArticle media={written} author={testimony.authorName} />
              </div>
              <div className="xl:col-span-4 xl:self-start">
                <SourceCard
                  source={written.source}
                  testimonyId={testimony.id}
                  title={testimony.title}
                  signedIn={!!viewer}
                  saved={testimony.bookmarked}
                />
              </div>
            </div>
            <RelatedVideos
              variant="written"
              result={related}
              signedIn={!!viewer}
              hrefFor={(page) => `/testimonies/${testimony.id}${page === 1 ? "" : `?page=${page}`}`}
            />
          </div>

          <CtaBanner title={tCta("title")} body={tCta("body")} />
        </main>
        <SiteFooter />
      </>
    );
  }

  if (audio) {
    const raw = await searchParams;
    const requested = Number.parseInt(first(raw.page) ?? "1", 10);
    const related = await getRelated("audio", testimony.id, Number.isFinite(requested) ? requested : 1, viewer?.id);

    return (
      <>
        <AppHeader />
        <main className="flex flex-1 flex-col overflow-x-clip bg-page">
          <VideoProvider>
            <AudioHero testimony={testimony} tag="audioTag" />

            <div className="mx-4 flex flex-col gap-8 pt-8 pb-12 lg:mx-[37px] lg:px-8">
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="flex min-w-0 flex-col gap-6 xl:col-span-8">
                  <AudioPlayer media={audio} durationSec={testimony.durationSec ?? 0} title={testimony.title} />
                  <TranscriptPanel segments={audio.transcript} variant="audio" />
                </div>
                <div className="xl:col-span-4 xl:self-start">
                  <SourceCard
                    source={audio.source}
                    testimonyId={testimony.id}
                    title={testimony.title}
                    signedIn={!!viewer}
                    saved={testimony.bookmarked}
                  />
                </div>
              </div>
              <RelatedVideos
                variant="audio"
                result={related}
                signedIn={!!viewer}
                hrefFor={(page) => `/testimonies/${testimony.id}${page === 1 ? "" : `?page=${page}`}`}
              />
            </div>
          </VideoProvider>

          <CtaBanner title={tCta("title")} body={tCta("body")} />
        </main>
        <SiteFooter />
      </>
    );
  }

  if (video) {
    const raw = await searchParams;
    const requested = Number.parseInt(first(raw.page) ?? "1", 10);
    const related = await getRelated("video", testimony.id, Number.isFinite(requested) ? requested : 1, viewer?.id);

    return (
      <>
        <AppHeader />
        <main className="flex flex-1 flex-col overflow-x-clip bg-page">
          <VideoProvider>
            <div className="relative mx-4 mt-3.5 lg:mx-[37px]">
              <VideoPlayer media={video} durationSec={testimony.durationSec ?? 0} title={testimony.title} />
              {bookmark}
            </div>

            <div className="mx-4 flex flex-col gap-8 pt-8 pb-12 lg:mx-[37px] lg:px-8">
              <VideoHeader testimony={testimony} />
              <div className="grid gap-6 xl:grid-cols-12">
                <div className="flex min-w-0 flex-col gap-6 xl:col-span-8">
                  <SummaryPanel summary={video.summary} />
                  <TranscriptPanel segments={video.transcript} />
                </div>
                <div className="xl:col-span-4 xl:self-start">
                  <SourceCard
                    source={video.source}
                    testimonyId={testimony.id}
                    title={testimony.title}
                    signedIn={!!viewer}
                    saved={testimony.bookmarked}
                  />
                </div>
              </div>
              <RelatedVideos
                result={related}
                signedIn={!!viewer}
                hrefFor={(page) => `/testimonies/${testimony.id}${page === 1 ? "" : `?page=${page}`}`}
              />
            </div>
          </VideoProvider>

          <CtaBanner title={tCta("title")} body={tCta("body")} />
        </main>
        <SiteFooter />
      </>
    );
  }

  const paragraphs = testimony.body.split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <AppHeader />
      <main className="flex flex-1 flex-col overflow-x-clip bg-page">
        <article className="mx-auto flex w-full max-w-[860px] flex-col gap-6 px-4 py-10 lg:py-14">
          <Link
            href="/testimonies"
            className="flex w-fit items-center gap-2 rounded-sm text-xs-1 font-bold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Image src="/testimonies/icons/card-arrow.svg" alt="" width={9} height={8} className="rtl:-scale-x-100" />
            {t("detail.back")}
          </Link>

          <div className="relative h-64 overflow-hidden rounded-lg sm:h-96">
            <Image src={testimony.image} alt="" fill priority sizes="860px" className="object-cover" />
            {bookmark}
          </div>

          <header className="flex flex-col items-start gap-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px] leading-[16.5px] font-medium">
              <span className="rounded-[8px] bg-info-subtle px-3 py-1 text-info">
                {t(`catalog.typeLabels.${testimony.type}`)}
              </span>
              <span
                className={`rounded-[8px] px-3 py-1 ${testimony.verification === "verified" ? "bg-success-subtle text-success" : "bg-warning-subtle text-warning-foreground"}`}
              >
                {t(`verification.${testimony.verification}`)}
              </span>
            </div>
            <h1 className="text-display-2xl leading-tight font-bold text-foreground">{testimony.title}</h1>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] leading-4 text-muted-foreground">
              <span>
                {t("detail.by")} {testimony.authorName}
              </span>
              <span>{t(`places.${testimony.place}`)}</span>
              <time dateTime={testimony.occurredAt}>
                {format.dateTime(new Date(testimony.occurredAt), {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  numberingSystem: "latn",
                })}
              </time>
              <span>{t("detail.views", { count: format.number(testimony.views, { numberingSystem: "latn" }) })}</span>
            </p>
          </header>

          <div className="flex flex-col gap-4 text-base leading-8 text-description">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </article>

        <CtaBanner title={tCta("title")} body={tCta("body")} />
      </main>
      <SiteFooter />
    </>
  );
}
