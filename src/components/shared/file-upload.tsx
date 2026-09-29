"use client";

import * as React from "react";

import { PaperclipIcon } from "@/components/icons/brand";
import { Icon } from "@/components/icons/icon";
import type { ActionResult } from "@/lib/action-result";
import { cn } from "@/lib/utils";

/*
 * Figma "Credential upload" (node 99:10183): 48px row, radius 12,
 * `upload-border`, soft green shadow; "attach" prompt with a paperclip at the
 * start, the accepted-types hint at the end.
 *
 * Upload is two-step and private: `reserve` (a Server Action passed in by the
 * feature) returns a random pathname, then the file goes straight to private
 * storage. The form only ever submits the reservation id (`name`).
 */

export type UploadReservation = { uploadId: string; pathname: string; driver: "blob" | "local" };

type FileUploadProps = {
  name: string;
  accept: string;
  maxBytes: number;
  reserve: (file: { name: string; size: number; type: string }) => Promise<ActionResult<UploadReservation>>;
  labels: {
    attach: string;
    hint: string;
    uploading: (percent: number) => string;
    replace: string;
    remove: string;
    tooLarge: string;
    failed: string;
  };
  invalid?: boolean;
  id?: string;
  "aria-describedby"?: string;
  className?: string;
  /** Called with true while a file is uploading (e.g. to hold the form's submit). */
  onBusyChange?: (busy: boolean) => void;
};

type State =
  | { status: "idle" }
  | { status: "uploading"; fileName: string; percent: number }
  | { status: "done"; fileName: string; uploadId: string }
  | { status: "error"; message: string };

function putLocal(uploadId: string, file: File, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `/api/uploads/credential/local?id=${encodeURIComponent(uploadId)}`);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (event) => event.lengthComputable && onProgress((event.loaded / event.total) * 100);
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(String(xhr.status))));
    xhr.onerror = () => reject(new Error("network"));
    xhr.send(file);
  });
}

function FileUpload({
  name,
  accept,
  maxBytes,
  reserve,
  labels,
  invalid,
  id,
  className,
  onBusyChange,
  ...aria
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [state, setState] = React.useState<State>({ status: "idle" });

  async function handleFile(file: File) {
    if (file.size > maxBytes) {
      setState({ status: "error", message: labels.tooLarge });
      return;
    }
    setState({ status: "uploading", fileName: file.name, percent: 0 });
    try {
      const reservation = await reserve({ name: file.name, size: file.size, type: file.type });
      if (!reservation.ok || !reservation.data) {
        setState({ status: "error", message: reservation.ok ? labels.failed : reservation.message });
        return;
      }
      const { uploadId, pathname, driver } = reservation.data;
      const onProgress = (percent: number) =>
        setState({ status: "uploading", fileName: file.name, percent: Math.round(percent) });

      if (driver === "blob") {
        const { upload } = await import("@vercel/blob/client");
        await upload(pathname, file, {
          access: "private",
          handleUploadUrl: "/api/uploads/credential",
          clientPayload: uploadId,
          contentType: file.type,
          onUploadProgress: ({ percentage }) => onProgress(percentage),
        });
      } else {
        await putLocal(uploadId, file, onProgress);
      }
      setState({ status: "done", fileName: file.name, uploadId });
    } catch {
      setState({ status: "error", message: labels.failed });
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const busy = state.status === "uploading";
  React.useEffect(() => onBusyChange?.(busy), [busy, onBusyChange]);
  const describedBy = [aria["aria-describedby"], id ? `${id}-status` : undefined].filter(Boolean).join(" ");

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div
        data-slot="file-upload"
        data-invalid={invalid || state.status === "error" || undefined}
        className="relative flex h-12 w-full items-center justify-between gap-3 overflow-hidden rounded-md border border-upload-border bg-background px-4 shadow-upload transition-[border-color,box-shadow] has-focus-visible:border-ring has-focus-visible:shadow-focus data-invalid:border-destructive"
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          className="sr-only"
          disabled={busy}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
        <input type="hidden" name={name} value={state.status === "done" ? state.uploadId : ""} />

        {state.status === "done" ? (
          <>
            <span className="flex min-w-0 items-center gap-2 text-xs-1 font-semibold text-primary">
              <Icon name="tick-square" size={18} className="shrink-0" />
              <span className="truncate" dir="auto">
                {state.fileName}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-3 text-xs-1 font-medium">
              <button
                type="button"
                className="text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
                onClick={() => inputRef.current?.click()}
              >
                {labels.replace}
              </button>
              <button
                type="button"
                className="text-subtle-foreground underline-offset-4 outline-none hover:underline focus-visible:underline"
                onClick={() => setState({ status: "idle" })}
              >
                {labels.remove}
              </button>
            </span>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="flex shrink-0 items-center gap-2 text-xs-1 font-semibold text-primary outline-none after:absolute after:inset-0 disabled:cursor-progress rtl:flex-row-reverse"
            >
              {busy ? labels.uploading(state.percent) : labels.attach}
              <PaperclipIcon />
            </button>
            <span className="truncate text-xs-1 font-medium text-hint" dir="auto">
              {busy ? state.fileName : labels.hint}
            </span>
          </>
        )}

        {busy && (
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary transition-transform rtl:origin-right"
            style={{ transform: `scaleX(${state.percent / 100})` }}
          />
        )}
      </div>
      <p id={id ? `${id}-status` : undefined} role="status" className="text-xs-1 text-destructive empty:hidden">
        {state.status === "error" ? state.message : ""}
      </p>
    </div>
  );
}

export { FileUpload };
