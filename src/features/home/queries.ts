import "server-only";

import { STORY_FIXTURES } from "./data";
import type { StoriesQuery, Story } from "./schemas";

/*
 * Read side of the home page stories. Backed by static fixtures for now; swap
 * the bodies for Prisma queries when stories move to the database —
 * the signatures and return shapes stay the same.
 */

const HOUR_MS = 60 * 60 * 1000;

/** Latest published stories, newest first. */
export async function getLatestStories({ category, limit }: StoriesQuery): Promise<Story[]> {
  const now = Date.now();
  return STORY_FIXTURES.filter((story) => category === "all" || story.category === category)
    .toSorted((a, b) => a.hoursAgo - b.hoursAgo)
    .slice(0, limit)
    .map(({ hoursAgo, ...story }) => ({ ...story, publishedAt: new Date(now - hoursAgo * HOUR_MS).toISOString() }));
}
