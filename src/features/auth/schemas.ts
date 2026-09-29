import { z } from "zod";

/*
 * Shared by client and server. Messages are i18n keys under `auth.errors`;
 * actions translate them before returning `fieldErrors`.
 */

export const email = z
  .string({ error: "emailRequired" })
  .trim()
  .toLowerCase()
  .min(1, "emailRequired")
  .max(254, "emailInvalid")
  .pipe(z.email("emailInvalid"));

export const password = z
  .string({ error: "passwordRequired" })
  .min(8, "passwordShort")
  .max(128, "passwordLong")
  .regex(/\p{L}/u, "passwordWeak")
  .regex(/\p{Nd}/u, "passwordWeak");

export const name = z.string({ error: "nameShort" }).trim().min(2, "nameShort").max(80, "nameLong");

export const otp = z
  .string({ error: "otpInvalid" })
  .trim()
  .regex(/^\d{6}$/, "otpInvalid");

/** Accepts digits with optional +, spaces, dashes, parentheses; 8–15 digits total. */
export const phone = z
  .string({ error: "phoneInvalid" })
  .trim()
  .regex(/^\+?[\d\s()-]+$/, "phoneInvalid")
  .transform((value) => (value.startsWith("+") ? "+" : "") + value.replace(/\D/g, ""))
  .refine((value) => {
    const digits = value.replace("+", "").length;
    return digits >= 8 && digits <= 15;
  }, "phoneInvalid");

export const terms = z.literal("on", { error: "termsRequired" });

export const affiliation = z.enum(["INSTITUTION", "FREELANCE"], { error: "affiliationRequired" });
export const specialty = z.enum(["FIELD_REPORTER", "DOCUMENTATION_RESEARCHER"], { error: "specialtyRequired" });

const next = z.string().max(512).optional();
const uploadId = z.string({ error: "credentialRequired" }).min(1, "credentialRequired").max(64, "credentialRequired");

export const signInSchema = z.object({
  email,
  password: z.string({ error: "passwordRequired" }).min(1, "passwordRequired").max(128, "passwordLong"),
  rememberMe: z.literal("on").optional(),
  next,
});

export const registerWitnessSchema = z.object({ name, email, password, terms, next });

export const registerJournalistSchema = z.object({
  name,
  email,
  password,
  phone,
  affiliation,
  specialty,
  uploadId,
  terms,
  next,
});

/** Google onboarding: identity comes from the session, so no email/password. */
export const onboardingWitnessSchema = z.object({ terms, next });

export const onboardingJournalistSchema = z.object({ name, phone, affiliation, specialty, uploadId, terms, next });

export const resubmitSchema = z.object({
  name,
  phone,
  affiliation,
  specialty,
  uploadId: z.string().max(64).optional(),
});

export const verifyEmailSchema = z.object({ email, otp, next });
export const resendSchema = z.object({ email, purpose: z.enum(["email-verification", "forget-password"]) });
export const forgotPasswordSchema = z.object({ email });
export const verifyResetSchema = z.object({ email, otp });

export const resetPasswordSchema = z
  .object({ password, confirmPassword: z.string({ error: "passwordMismatch" }) })
  .refine((data) => data.password === data.confirmPassword, {
    message: "passwordMismatch",
    path: ["confirmPassword"],
  });

export const beginUploadSchema = z.object({
  name: z.string().min(1).max(512),
  size: z.number().int().positive(),
  type: z.string().max(100),
});

export type ErrorKey =
  | "emailRequired"
  | "emailInvalid"
  | "passwordRequired"
  | "passwordShort"
  | "passwordLong"
  | "passwordWeak"
  | "passwordMismatch"
  | "nameShort"
  | "nameLong"
  | "otpInvalid"
  | "phoneInvalid"
  | "termsRequired"
  | "affiliationRequired"
  | "specialtyRequired"
  | "credentialRequired";

/** FormData → plain object, keeping only string values (files are uploaded separately). */
export function formToObject(formData: FormData) {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) if (typeof value === "string") out[key] = value;
  return out;
}
