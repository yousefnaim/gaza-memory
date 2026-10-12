import { z } from "zod";

import { CITY_SLUGS } from "@/lib/governorates";
import { EVENT_TYPES } from "@/lib/taxonomy";

import type { ShareKind } from "./kinds";

/*
 * Step 2 ("التفاصيل") of the add-testimony form. Error messages are keys of
 * `share.details.errors`, translated where they're shown.
 */

const EARLIEST_YEAR = 1990;

export const detailsSchema = z.object({
  title: z.string().trim().min(1, "titleRequired").min(3, "titleShort").max(120, "titleLong"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "dateRequired")
    .refine((value) => Number(value.slice(0, 4)) >= EARLIEST_YEAR, "dateOld")
    .refine((value) => value <= new Date().toISOString().slice(0, 10), "dateFuture"),
  governorate: z.enum(CITY_SLUGS, { error: "governorateRequired" }),
  event: z.enum(EVENT_TYPES, { error: "eventRequired" }),
  description: z.string().trim().min(1, "descriptionRequired").min(20, "descriptionShort").max(1000, "descriptionLong"),
});

export type DetailsValues = { title: string; date: string; governorate: string; event: string; description: string };
export type DetailsErrors = Partial<Record<keyof DetailsValues | "file", string>>;

export const EMPTY_DETAILS: DetailsValues = { title: "", date: "", governorate: "", event: "", description: "" };

const MB = 1024 * 1024;

/** What each kind of testimony accepts as its file; the written kind has none (its text comes later). */
export const FILE_RULES: Record<Exclude<ShareKind, "text">, { accept: string; types: string[]; maxBytes: number }> = {
  video: {
    accept: "video/mp4,video/quicktime,video/webm",
    types: ["video/mp4", "video/quicktime", "video/webm"],
    maxBytes: 500 * MB,
  },
  image: {
    accept: "image/jpeg,image/png,video/mp4",
    types: ["image/jpeg", "image/png", "video/mp4"],
    maxBytes: 100 * MB,
  },
  voice: {
    accept: "audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/m4a",
    types: ["audio/mpeg", "audio/wav", "audio/x-wav", "audio/mp4", "audio/x-m4a", "audio/m4a"],
    maxBytes: 100 * MB,
  },
};

/** Validates the details (and the file, when the kind needs one); returns error keys per field. */
export function validateDetails(kind: ShareKind, values: DetailsValues, file: File | null): DetailsErrors {
  const errors: DetailsErrors = {};
  const parsed = detailsSchema.safeParse(values);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as keyof DetailsValues;
      errors[field] ??= issue.message;
    }
  }
  if (kind !== "text") {
    const rule = FILE_RULES[kind];
    if (!file) errors.file = "fileRequired";
    else if (!rule.types.includes(file.type)) errors.file = "fileType";
    else if (file.size > rule.maxBytes) errors.file = "fileSize";
  }
  return errors;
}
