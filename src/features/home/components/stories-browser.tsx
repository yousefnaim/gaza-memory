"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, useTransition } from "react";

import { STORY_FILTERS, type Story, type StoryFilter } from "../schemas";
import { StoryCard } from "./story-card";

/**
 * Filter chips (Figma "Component 2", node 185:1998) over the story grid. The
 * first page ("all") is server-rendered; other filters come from
 * `GET /api/stories` and are cached for the visit.
 */
export function StoriesBrowser({ initial }: { initial: Story[] }) {
  const t = useTranslations("home.stories");
  const [filter, setFilter] = useState<StoryFilter>("all");
  const [stories, setStories] = useState(initial);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const cache = useRef(new Map<StoryFilter, Story[]>([["all", initial]]));
  const latest = useRef<StoryFilter>("all");

  function select(next: StoryFilter) {
    if (next === filter) return;
    setFilter(next);
    latest.current = next;
    const cached = cache.current.get(next);
    if (cached) {
      setFailed(false);
      setStories(cached);
      return;
    }
    startTransition(async () => {
      try {
        const res = await fetch(`/api/stories?category=${next}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { stories: Story[] };
        cache.current.set(next, data.stories);
        // Ignore answers for a chip the user has already left.
        if (latest.current !== next) return;
        startTransition(() => {
          setFailed(false);
          setStories(data.stories);
        });
      } catch {
        if (latest.current === next) startTransition(() => setFailed(true));
      }
    });
  }

  return (
    <>
      <div role="group" aria-label={t("filters")} className="flex flex-wrap items-center gap-2.5">
        {STORY_FILTERS.map((key) => {
          const active = key === filter;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => select(key)}
              className={`rounded-lg border px-[18px] py-2 text-xs-1 leading-[19.5px] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${active ? "border-primary bg-primary text-primary-foreground" : "border-card-border bg-card text-meta hover:text-primary"}`}
            >
              {t(`categories.${key}`)}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" aria-busy={pending} className={pending ? "opacity-60 transition-opacity" : undefined}>
        {failed ? (
          <p className="py-10 text-center text-base text-destructive">{t("error")}</p>
        ) : stories.length === 0 ? (
          <p className="py-10 text-center text-base text-meta">{t("empty")}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {stories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
