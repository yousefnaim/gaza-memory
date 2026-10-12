"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import type { VideoMedia } from "../video";
import { useVideoBridge } from "./video-context";

/** "05:40" */
function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

const icon = (name: string) => `/testimonies/player/${name}.svg`;

type VideoPlayerProps = {
  media: VideoMedia;
  /** Recording length, shown until the video reports its own. */
  durationSec: number;
  title: string;
};

/**
 * Video player (Figma "Frame 14", node 209:11995): the poster at 1654×627
 * (radius 16) with a custom control bar on a 30% black scrim — timeline with
 * scene pins, fullscreen / picture-in-picture / subtitles / quality on one
 * side, verified-timestamp badge, time, volume, ±10s and play on the other.
 * Controls are laid out left to right in both languages, like the design.
 */
export function VideoPlayer({ media, durationSec, title }: VideoPlayerProps) {
  const t = useTranslations("testimonies.player");
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(durationSec);
  const [volume, setVolume] = useState(0.75);
  const [buffered, setBuffered] = useState(0);
  const live = !!media.src;
  const bridge = useVideoBridge();

  useEffect(() => {
    if (video.current) video.current.volume = volume;
  }, [volume]);

  const seekTo = (seconds: number) => {
    const element = video.current;
    if (!element) return;
    element.currentTime = Math.min(Math.max(seconds, 0), element.duration || duration);
  };

  const { register } = bridge;
  useEffect(() => {
    if (!live) return;
    register(seekTo);
    return () => register(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, register]);

  const toggle = () => {
    const element = video.current;
    if (!element) return;
    if (element.paused) void element.play();
    else element.pause();
  };

  const seek = (seconds: number) => {
    const element = video.current;
    if (!element) return;
    element.currentTime = Math.min(Math.max(seconds, 0), duration);
  };

  const onTimeline = (event: MouseEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    seek(((event.clientX - box.left) / box.width) * duration);
  };

  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.current?.requestFullscreen?.();
  };

  const pip = () => {
    if (document.pictureInPictureElement) void document.exitPictureInPicture();
    else void video.current?.requestPictureInPicture?.();
  };

  const progress = duration ? (time / duration) * 100 : 0;
  const button =
    "flex shrink-0 items-center justify-center rounded-xs outline-none focus-visible:ring-3 focus-visible:ring-primary-foreground/60 disabled:opacity-60";

  return (
    <div
      ref={root}
      className="relative aspect-[1654/627] min-h-60 w-full overflow-hidden rounded-lg bg-foreground"
      dir="ltr"
    >
      {live ? (
        <video
          ref={video}
          src={media.src}
          poster={media.poster}
          preload="metadata"
          playsInline
          aria-label={title}
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => {
            setTime(event.currentTarget.currentTime);
            bridge.setTime(event.currentTarget.currentTime);
          }}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onProgress={(event) => {
            const ranges = event.currentTarget.buffered;
            if (ranges.length) setBuffered(ranges.end(ranges.length - 1));
          }}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <Image
          src={media.poster}
          alt={title}
          fill
          priority
          sizes="(min-width: 1024px) calc(100vw - 74px), 100vw"
          className="object-cover object-top"
        />
      )}

      <div className="absolute inset-x-0 bottom-[5px] flex flex-col gap-3 bg-foreground/30 p-4 sm:p-6">
        <div
          role="slider"
          aria-label={t("timeline")}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${clock(time)} / ${clock(duration)}`}
          tabIndex={live ? 0 : -1}
          onClick={live ? onTimeline : undefined}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") seek(time + 5);
            if (event.key === "ArrowLeft") seek(time - 5);
          }}
          className={`relative h-2 w-full rounded-full bg-primary-foreground/20 ${live ? "cursor-pointer" : ""}`}
        >
          <div
            aria-hidden
            className="absolute inset-y-0 end-0 rounded-full bg-primary-foreground/30"
            style={{ left: `${live && duration ? (buffered / duration) * 100 : 28}%` }}
          />
          {live && (
            <div
              aria-hidden
              className="absolute inset-y-0 start-0 rounded-full bg-primary-foreground"
              style={{ width: `${progress}%` }}
            />
          )}
          {media.markers.map((marker) => (
            <span
              key={marker.at}
              aria-hidden
              className={`absolute inset-y-0 w-[0.35%] min-w-[3px] rounded-xs ${marker.tone === "ok" ? "bg-marker-ok" : "bg-marker-flag"}`}
              style={{ left: `${marker.at}%` }}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button type="button" onClick={fullscreen} aria-label={t("fullscreen")} className={`${button} size-[18px]`}>
              <Image src={icon("fullscreen")} alt="" width={18} height={18} />
            </button>
            <button
              type="button"
              onClick={pip}
              disabled={!live}
              aria-label={t("pictureInPicture")}
              className={`${button} h-4 w-5`}
            >
              <Image src={icon("pip")} alt="" width={20} height={16} />
            </button>
            <button type="button" disabled aria-label={t("subtitles")} className={`${button} h-4 w-5`}>
              <Image src={icon("subtitles")} alt="" width={20} height={16} />
            </button>
            <span className="rounded-[4px] bg-primary-foreground/10 px-2 py-0.5 font-mono text-[12px] leading-4 font-medium text-primary-foreground">
              1080p FHD
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-1.5 rounded-[4px] bg-primary-foreground/10 px-2.5 py-1 text-[12px] leading-4 text-primary-foreground/80 sm:flex">
              <span dir="rtl">{t("synced")}</span>
              <Image src={icon("verified")} alt="" width={12} height={12} />
            </span>
            <span className="font-mono text-[12px] leading-4 text-primary-foreground/90 tabular">
              {clock(time)} / <strong className="font-semibold text-primary-foreground">{clock(duration)}</strong>
            </span>
            <div className="hidden items-center gap-2 sm:flex">
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                disabled={!live}
                onChange={(event) => setVolume(Number(event.target.value))}
                aria-label={t("volume")}
                className="h-1.5 w-16 cursor-pointer appearance-none rounded-full bg-primary-foreground/30 accent-white disabled:cursor-default"
              />
              <Image src={icon("volume")} alt="" width={18} height={18} />
            </div>
            <button
              type="button"
              onClick={() => seek(time + 10)}
              disabled={!live}
              aria-label={t("forward")}
              className={`${button} h-[21px] w-[18px]`}
            >
              <Image src={icon("forward10")} alt="" width={18} height={21} />
            </button>
            <button
              type="button"
              onClick={toggle}
              disabled={!live}
              aria-label={playing ? t("pause") : t("play")}
              className={`${button} size-[14px]`}
            >
              {playing ? (
                <Image src={icon("play")} alt="" width={14} height={14} />
              ) : (
                <svg
                  viewBox="0 0 14 14"
                  width="14"
                  height="14"
                  aria-hidden
                  fill="currentColor"
                  className="text-primary-foreground"
                >
                  <path d="M2 0v14l11-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
