import type { ShareKind } from "./kinds";

/*
 * Step 2 ("المادة والتفاصيل") of the add-testimony form. Every kind of
 * testimony has the same three base fields (title, approximate date, place)
 * and its own extras, as in Figma. Error messages are keys of
 * `share.details.errors`, translated where they're shown.
 */

export type FieldType = "text" | "select" | "textarea";

export type FieldDef = {
  name: string;
  type: FieldType;
  /** Choices of a select: keys of `share.details.options.<name>`. */
  options?: readonly string[];
  min?: number;
  max: number;
  /** Half width next to another half-width field (from the sm breakpoint). */
  half?: boolean;
  /** Taller textarea. */
  tall?: boolean;
};

const BASE: FieldDef[] = [
  { name: "title", type: "text", min: 3, max: 120 },
  { name: "date", type: "text", max: 10, half: true },
  { name: "place", type: "text", min: 2, max: 120, half: true },
];

const PEOPLE = ["consent", "noConsent", "none"] as const;

/** Fields per kind, in display order. `date` is rendered as a date input. */
export const DETAIL_FIELDS: Record<ShareKind, FieldDef[]> = {
  video: [
    ...BASE,
    { name: "filmedBy", type: "text", min: 2, max: 120, half: true },
    { name: "peopleVisible", type: "select", options: PEOPLE, max: 20, half: true },
    { name: "context", type: "textarea", min: 20, max: 1000 },
  ],
  image: [
    ...BASE,
    { name: "photographer", type: "text", min: 2, max: 120, half: true },
    { name: "facesVisible", type: "select", options: PEOPLE, max: 20, half: true },
    { name: "context", type: "textarea", min: 20, max: 1000 },
  ],
  voice: [
    ...BASE,
    { name: "speaker", type: "text", min: 2, max: 120, half: true },
    { name: "language", type: "select", options: ["ar", "en", "other"], max: 20, half: true },
    { name: "context", type: "textarea", min: 20, max: 1000 },
  ],
  text: [
    ...BASE,
    { name: "author", type: "text", min: 2, max: 120, half: true },
    { name: "reportType", type: "select", options: ["field", "personal", "analysis"], max: 20, half: true },
    { name: "summary", type: "textarea", min: 20, max: 500 },
    { name: "body", type: "textarea", min: 100, max: 20000, tall: true },
  ],
};

export type DetailsValues = Record<string, string>;
export type DetailsErrors = Record<string, string | undefined>;

export const EMPTY_DETAILS: DetailsValues = {};

const MB = 1024 * 1024;
const EARLIEST_YEAR = 1990;

export type FileRule = { accept: string; types: string[]; maxBytes: number; required: boolean };

/** What each kind accepts as its file. For written testimonies it's optional supporting material. */
export const FILE_RULES: Record<ShareKind, FileRule> = {
  video: {
    accept: "video/mp4,video/quicktime",
    types: ["video/mp4", "video/quicktime"],
    maxBytes: 500 * MB,
    required: true,
  },
  image: {
    accept: "image/jpeg,image/png,video/mp4",
    types: ["image/jpeg", "image/png", "video/mp4"],
    maxBytes: 100 * MB,
    required: true,
  },
  voice: {
    accept: "audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/m4a",
    types: ["audio/mpeg", "audio/wav", "audio/x-wav", "audio/mp4", "audio/x-m4a", "audio/m4a"],
    maxBytes: 100 * MB,
    required: true,
  },
  text: {
    accept:
      "image/jpeg,image/png,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    types: [
      "image/jpeg",
      "image/png",
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    maxBytes: 50 * MB,
    required: false,
  },
};

/** Validates the fields of a kind (and its file); returns an error key per field, empty when all is fine. */
export function validateDetails(kind: ShareKind, values: DetailsValues, file: File | null): DetailsErrors {
  const errors: DetailsErrors = {};

  for (const field of DETAIL_FIELDS[kind]) {
    const value = (values[field.name] ?? "").trim();
    if (!value) {
      errors[field.name] = "required";
      continue;
    }
    if (field.name === "date") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) errors.date = "required";
      else if (Number(value.slice(0, 4)) < EARLIEST_YEAR) errors.date = "dateOld";
      else if (value > new Date().toISOString().slice(0, 10)) errors.date = "dateFuture";
      continue;
    }
    if (field.type === "select") {
      if (!field.options?.includes(value)) errors[field.name] = "required";
      continue;
    }
    if (field.min && value.length < field.min) errors[field.name] = "tooShort";
    else if (value.length > field.max) errors[field.name] = "tooLong";
  }

  const rule = FILE_RULES[kind];
  if (!file) {
    if (rule.required) errors.file = "fileRequired";
  } else if (!rule.types.includes(file.type)) errors.file = "fileType";
  else if (file.size > rule.maxBytes) errors.file = "fileSize";

  return errors;
}

/** Step 3 ("الخصوصية والموافقة"): how the identity is handled and what the material may be used for. */
export type PrivacyValues = {
  identity: "" | "anonymous" | "named";
  archive: boolean;
  contact: boolean;
  publish: boolean;
};

export const EMPTY_PRIVACY: PrivacyValues = { identity: "", archive: false, contact: true, publish: false };
