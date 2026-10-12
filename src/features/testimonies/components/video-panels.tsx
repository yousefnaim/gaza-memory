"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import type { TranscriptSegment } from "../video";
import { useVideoBridge } from "./video-context";

const panel = "flex flex-col gap-4 rounded-lg border border-card-border/70 bg-card p-5 shadow-xs sm:p-[33px]";

/** "00:46" */
function clock(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

/** "السياق الميداني والملخص التنفيذي" card (Figma node 209:12719): heading with icon, hairline, 16px copy. */
export function SummaryPanel({ summary }: { summary: string }) {
  const t = useTranslations("testimonies.video");
  return (
    <section className={panel} aria-labelledby="video-summary">
      <h2
        id="video-summary"
        className="flex items-center gap-2 border-b border-panel-divider pb-[17px] text-display-lg leading-[30px] font-bold text-foreground"
      >
        <Image src="/testimonies/video/summary.svg" alt="" width={16} height={14} />
        {t("summaryTitle")}
      </h2>
      <p className="text-base leading-6 text-muted-foreground">{summary}</p>
    </section>
  );
}

/**
 * Transcript card (Figma node 209:12740): heading, hint and the "copy all"
 * button over a hairline, then the timecoded segments. Each segment shows its
 * speaker, topic and a timecode chip that jumps the video there; the one under
 * the playhead is highlighted (the second by default, as in the design).
 */
export function TranscriptPanel({
  segments,
  variant = "video",
}: {
  segments: TranscriptSegment[];
  /** Audio testimonies have their own heading and hint. */
  variant?: "video" | "audio";
}) {
  const t = useTranslations("testimonies.video");
  const { time, live, seek } = useVideoBridge();

  const playing = live ? segments.findIndex((s) => time >= s.start && time <= s.end) : 1;

  async function copyAll() {
    const text = segments.map((s) => `${s.speaker} (${clock(s.start)} - ${clock(s.end)})\n${s.text}`).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t("copied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  }

  return (
    <section className={`${panel} gap-6`} aria-labelledby="video-transcript">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-panel-divider pb-[17px]">
        <div className="flex flex-col gap-0.5">
          <h2
            id="video-transcript"
            className="flex items-center gap-2 text-display-lg leading-[30px] font-bold text-foreground"
          >
            <Image src="/testimonies/video/transcript.svg" alt="" width={22} height={19} />
            {t(variant === "audio" ? "audioTranscriptTitle" : "transcriptTitle")}
          </h2>
          <p className="text-xs-1 leading-[19.5px] text-muted-foreground">
            {t(variant === "audio" ? "audioTranscriptHint" : "transcriptHint")}
          </p>
        </div>
        <button
          type="button"
          onClick={copyAll}
          className="flex items-center gap-1 rounded-[8px] border border-chip-border px-[13px] py-[7px] text-xs-2 text-subtle-foreground outline-none hover:bg-chip focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Image src="/testimonies/video/copy.svg" alt="" width={10} height={12} />
          {t("copyAll")}
        </button>
      </div>

      <ol className="flex flex-col gap-4">
        {segments.map((segment, index) => {
          const active = index === playing;
          const range = `${clock(segment.start)} - ${clock(segment.end)}`;
          return (
            <li
              key={segment.start}
              aria-current={active ? "true" : undefined}
              className={`flex flex-col-reverse gap-3 rounded-[12px] border p-[17px] sm:flex-row sm:items-start sm:justify-between sm:gap-4 ${active ? "border-segment-active-border bg-segment-active" : "border-transparent"}`}
            >
              <button
                type="button"
                onClick={() => seek(segment.start)}
                aria-label={t("jumpTo", { range })}
                className={`flex h-fit w-fit shrink-0 items-center gap-1 rounded-[4px] px-2.5 py-1 font-mono text-[12px] leading-4 font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${active ? "bg-primary text-primary-foreground" : "bg-chip text-subtle-foreground hover:bg-chip-border"}`}
                dir="ltr"
              >
                {range}
                <Image
                  src={`/testimonies/video/segment-arrow${active ? "-active" : ""}.svg`}
                  alt=""
                  width={6}
                  height={7}
                />
              </button>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="flex flex-wrap items-center gap-2">
                  <strong className={`text-base leading-6 font-bold ${active ? "text-primary" : "text-foreground"}`}>
                    {segment.speaker}
                  </strong>
                  <span className={`text-xs-1 leading-[19.5px] ${active ? "text-primary" : "text-subtle-foreground"}`}>
                    | {active ? t("current") : segment.topic}
                  </span>
                </p>
                <p
                  className={`text-base ${active ? "leading-[26px] text-segment-active-foreground" : "leading-6 text-subtle-foreground"}`}
                >
                  {segment.text}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
