"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import type { AudioMedia } from "../audio";
import { useVideoBridge } from "./video-context";

/** "05:40" */
function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

const SPEEDS = [1, 1.25, 1.5, 2, 0.75] as const;

type AudioPlayerProps = {
  media: AudioMedia;
  durationSec: number;
  title: string;
};

/**
 * Audio testimony player: a deep-green card (the CTA gradient) with a
 * waveform you can click to seek, the playhead, the time at both ends and
 * the controls — back 10s, a round play button, forward 10s and speed.
 * Without an audio file the controls are disabled and the waveform is static.
 * Laid out left to right in both languages, like the video player.
 */
export function AudioPlayer({ media, durationSec, title }: AudioPlayerProps) {
  const t = useTranslations("testimonies.video");
  const tPlayer = useTranslations("testimonies.player");
  const audio = useRef<HTMLAudioElement>(null);
  const bridge = useVideoBridge();
  const { register } = bridge;
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(durationSec);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const live = !!media.src;

  const seek = (seconds: number) => {
    const element = audio.current;
    if (!element) return;
    element.currentTime = Math.min(Math.max(seconds, 0), element.duration || duration);
  };

  useEffect(() => {
    if (!live) return;
    register(seek);
    return () => register(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, register]);

  const toggle = () => {
    const element = audio.current;
    if (!element) return;
    if (element.paused) void element.play();
    else element.pause();
  };

  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]!;
    setSpeed(next);
    if (audio.current) audio.current.playbackRate = next;
  };

  const onWave = (event: MouseEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    seek(((event.clientX - box.left) / box.width) * duration);
  };

  const progress = duration ? Math.min(100, (time / duration) * 100) : 0;
  const round =
    "flex shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-primary-foreground/60 disabled:opacity-50";

  return (
    <section
      aria-label={t("audioLabel")}
      dir="ltr"
      className="relative isolate flex flex-col gap-6 overflow-hidden rounded-lg bg-cta p-5 text-primary-foreground shadow-xs sm:p-8"
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-cta-gradient opacity-90" />

      {live && (
        <audio
          ref={audio}
          src={media.src}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => {
            setTime(event.currentTarget.currentTime);
            bridge.setTime(event.currentTarget.currentTime);
          }}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        />
      )}

      <div className="flex items-center justify-between gap-3 text-xs-1 leading-[19.5px]">
        <span dir="rtl" className="font-bold">
          {title}
        </span>
        <span dir="rtl" className="rounded-full bg-primary-foreground/10 px-3 py-1 text-[12px] leading-4">
          {t("audioDuration")} <span className="font-mono tabular">{clock(duration)}</span>
        </span>
      </div>

      <div
        role="slider"
        aria-label={tPlayer("timeline")}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={`${clock(time)} / ${clock(duration)}`}
        tabIndex={live ? 0 : -1}
        onClick={live ? onWave : undefined}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") seek(time + 5);
          if (event.key === "ArrowLeft") seek(time - 5);
        }}
        className={`relative flex h-28 items-center gap-[3px] sm:h-36 ${live ? "cursor-pointer" : ""}`}
      >
        {media.waveform.map((height, index) => (
          <span
            key={index}
            aria-hidden
            className={`min-w-px flex-1 rounded-full ${(index / media.waveform.length) * 100 < progress ? "bg-primary-foreground" : "bg-primary-foreground/35"}`}
            style={{ height: `${height}%` }}
          />
        ))}
        <span
          aria-hidden
          className="absolute inset-y-0 w-0.5 rounded-full bg-primary-foreground"
          style={{ left: `${progress}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-[12px] leading-4 text-primary-foreground/90 tabular">{clock(time)}</span>

        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => seek(time - 10)}
            disabled={!live}
            aria-label={t("back")}
            className={`${round} size-9 bg-primary-foreground/10 hover:bg-primary-foreground/20`}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden
            >
              <path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4" strokeLinecap="round" strokeLinejoin="round" />
              <text x="12" y="15.5" fontSize="7" textAnchor="middle" fill="currentColor" stroke="none">
                10
              </text>
            </svg>
          </button>
          <button
            type="button"
            onClick={toggle}
            disabled={!live}
            aria-label={playing ? tPlayer("pause") : tPlayer("play")}
            className={`${round} size-14 bg-primary-foreground text-cta hover:opacity-90`}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
                <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
                <path d="M7 4v16l13-8z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={() => seek(time + 10)}
            disabled={!live}
            aria-label={tPlayer("forward")}
            className={`${round} size-9 bg-primary-foreground/10 hover:bg-primary-foreground/20`}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden
            >
              <path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v4h-4" strokeLinecap="round" strokeLinejoin="round" />
              <text x="12" y="15.5" fontSize="7" textAnchor="middle" fill="currentColor" stroke="none">
                10
              </text>
            </svg>
          </button>
          <button
            type="button"
            onClick={cycleSpeed}
            disabled={!live}
            aria-label={`${t("speed")}: ${speed}x`}
            className="rounded-md bg-primary-foreground/10 px-2.5 py-1 font-mono text-[12px] leading-4 outline-none hover:bg-primary-foreground/20 focus-visible:ring-3 focus-visible:ring-primary-foreground/60 disabled:opacity-50"
          >
            {speed}x
          </button>
        </div>

        <span className="font-mono text-[12px] leading-4 text-primary-foreground/90 tabular">{clock(duration)}</span>
      </div>
    </section>
  );
}
