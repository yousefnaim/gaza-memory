import type { TestimonyType } from "./schemas";

/*
 * Static player data for video testimonies until recordings are uploaded.
 * `src` is the video file; without one the player shows the poster with its
 * controls, as in the Figma frame (node 209:11995).
 */

export type VideoMarker = {
  /** Position on the timeline, 0–100. */
  at: number;
  /** "flag": a scene worth noting, "ok": a verified moment. */
  tone: "flag" | "ok";
};

export type VideoMedia = {
  poster: string;
  src?: string;
  markers: VideoMarker[];
};

const DEFAULT_MEDIA: VideoMedia = {
  poster: "/testimonies/video-poster.jpg",
  markers: [
    { at: 31.65, tone: "flag" },
    { at: 57.47, tone: "ok" },
    { at: 84.65, tone: "flag" },
  ],
};

/** Player data for a testimony, or null when it isn't a video. */
export function getVideoMedia(id: string, type: TestimonyType): VideoMedia | null {
  if (type !== "video") return null;
  return VIDEO_MEDIA[id] ?? DEFAULT_MEDIA;
}

const VIDEO_MEDIA: Record<string, VideoMedia> = {};
