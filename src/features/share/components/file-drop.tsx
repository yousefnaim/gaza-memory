"use client";

import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";

import { Icon } from "@/components/icons/icon";
import { cn } from "@/lib/utils";

import type { ShareKind } from "../kinds";
import { FILE_RULES } from "../schemas";

/** "2.4 MB" */
function size(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

type FileDropProps = {
  kind: Exclude<ShareKind, "text">;
  file: File | null;
  onFile: (file: File | null) => void;
  error?: string;
};

/**
 * Upload area of step 2: a dashed green box with an upload badge, the
 * "ارفع …" label and the accepted-types hint. Click or drop to choose;
 * the chosen file shows its name and size with replace / remove. The file is
 * only held in the browser for now — sending it is a later step.
 */
export function FileDrop({ kind, file, onFile, error }: FileDropProps) {
  const t = useTranslations("share.details");
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const errorId = useId();
  const rule = FILE_RULES[kind];

  return (
    <div className="flex flex-col gap-2">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          const dropped = event.dataTransfer.files[0];
          if (dropped) onFile(dropped);
        }}
        className={cn(
          "flex flex-col items-center gap-3 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors",
          over ? "border-primary bg-tag-subtle" : "border-role-badge-border bg-segment-active",
          error && "border-destructive bg-destructive-subtle",
        )}
      >
        <input
          ref={input}
          type="file"
          name="file"
          accept={rule.accept}
          className="sr-only"
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onFile(event.target.files?.[0] ?? null)}
        />
        <span className="flex size-11 items-center justify-center rounded-full bg-primary-foreground text-primary shadow-card">
          <Icon name="upload" size={22} />
        </span>
        {file ? (
          <>
            <p className="text-base font-bold text-foreground" dir="auto">
              {file.name}
            </p>
            <p className="text-xs-2 text-subtle-foreground tabular" dir="ltr">
              {size(file.size)}
            </p>
            <div className="flex items-center gap-4 text-xs-1 font-bold">
              <button type="button" onClick={() => input.current?.click()} className="text-primary hover:underline">
                {t("file.replace")}
              </button>
              <button type="button" onClick={() => onFile(null)} className="text-destructive hover:underline">
                {t("file.remove")}
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex flex-col items-center gap-1 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="text-base font-bold text-primary">{t(`file.${kind}.label`)}</span>
            <span className="text-xs-1 text-description">{t("file.drop")}</span>
            <span className="text-xs-2 text-subtle-foreground">{t(`file.${kind}.hint`)}</span>
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs-1 text-destructive">
          {t(`errors.${error as "fileRequired"}`)}
        </p>
      )}
    </div>
  );
}
