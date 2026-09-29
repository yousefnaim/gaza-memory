"use server";

import { headers } from "next/headers";
import { redirect as nextRedirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import type { z } from "zod";

import { redirect } from "@/i18n/navigation";
import { toLocale } from "@/lib/email";
import { actionError, type ActionResult } from "@/lib/action-result";
import { auth } from "@/lib/auth";
import { newCredentialPathname, storageDriver } from "@/lib/credential-storage";
import { db } from "@/lib/db";
import { googleEnabled } from "@/lib/env";
import { CREDENTIAL_MAX_BYTES, CREDENTIAL_TYPES, sanitizeFileName } from "@/lib/file-checks";
import { clientIp, rateLimit, type RateLimitResult } from "@/lib/rate-limit";
import { safeNext } from "@/lib/safe-next";
import { getViewer } from "@/lib/session";

import {
  clearFlow,
  clearResetGrant,
  ensureUploadSession,
  getFlow,
  getResetGrant,
  setFlow,
  setResetGrant,
  uploadSessionHash,
} from "./flow-cookies";
import {
  beginUploadSchema,
  forgotPasswordSchema,
  formToObject,
  onboardingJournalistSchema,
  onboardingWitnessSchema,
  registerJournalistSchema,
  registerWitnessSchema,
  resetPasswordSchema,
  resubmitSchema,
  signInSchema,
  verifyEmailSchema,
  verifyResetSchema,
} from "./schemas";
import {
  exchangeResetOtpForGrant,
  finalizeAccount,
  registerWithPassword,
  resetPasswordWithGrant,
  resubmitApplication,
  ServiceError,
} from "./service";

type Result<T = undefined> = ActionResult<T>;

// ─── helpers ────────────────────────────────────────────────────────────────

async function locale() {
  return toLocale(await getLocale());
}

async function t() {
  return getTranslations("auth.errors");
}

/** Zod issues → translated `fieldErrors` (messages in schemas are i18n keys). */
async function invalid(error: z.ZodError): Promise<Result<never>> {
  const tr = await t();
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    const key = tr.has(issue.message as never) ? issue.message : "generic";
    (fieldErrors[field] ??= []).push(tr(key as never));
  }
  return actionError(tr("checkFields"), fieldErrors);
}

async function throttled<T = never>(limit: RateLimitResult & { ok: false }): Promise<Result<T>> {
  const tr = await t();
  const minutes = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
  return { ok: false, message: tr("tooMany", { minutes }), data: { retryAfterSec: limit.retryAfterSec } as T };
}

/** Better Auth error code. Checked structurally: the thrown APIError class lives in @better-auth/core, not better-auth/api. */
function apiCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("body" in error)) return undefined;
  const code = (error as { body?: { code?: unknown } }).body?.code;
  return typeof code === "string" ? code : undefined;
}

async function go(pathname: string, query?: Record<string, string>): Promise<never> {
  return redirect({ href: query ? { pathname, query } : pathname, locale: await locale() });
}

function nextQuery(next: string | undefined) {
  const target = safeNext(next, "");
  return target ? { next: target } : undefined;
}

async function serviceErrorMessage(error: ServiceError) {
  const tr = await t();
  switch (error.code) {
    case "upload-invalid":
      return actionError(tr("credentialInvalid"), { uploadId: [tr("credentialInvalid")] });
    case "upload-missing":
      return actionError(tr("credentialRequired"), { uploadId: [tr("credentialRequired")] });
    case "already-finalized":
      return actionError(tr("alreadyFinalized"));
    case "not-rejected":
      return actionError(tr("notEditable"));
    case "grant-invalid":
      return actionError(tr("resetExpired"));
    case "user-not-found":
      return actionError(tr("generic"));
  }
}

// ─── Sign in ────────────────────────────────────────────────────────────────

export async function signInAction(_prev: Result | null, formData: FormData): Promise<Result> {
  const parsed = signInSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { email, password, rememberMe, next } = parsed.data;

  const limit = await rateLimit("signIn", { ip: await clientIp(), email });
  if (!limit.ok) return throttled(limit);

  try {
    await auth.api.signInEmail({
      body: { email, password, rememberMe: rememberMe === "on" },
      headers: await headers(),
    });
  } catch (error) {
    const code = apiCode(error);
    if (code === "EMAIL_NOT_VERIFIED") {
      // The password was correct: send a fresh code and continue verification.
      const sendLimit = await rateLimit("sendOtp", { ip: await clientIp(), email }, ":email-verification");
      if (sendLimit.ok) await auth.api.sendVerificationOTP({ body: { email, type: "email-verification" } });
      await setFlow({
        email,
        purpose: "email-verification",
        next: safeNext(next, "") || undefined,
        sentAt: Date.now(),
      });
      return go("/verify-email");
    }
    const tr = await t();
    if (code === "INVALID_EMAIL_OR_PASSWORD") return actionError(tr("invalidCredentials"));
    console.error("[auth] sign-in failed", error);
    return actionError(tr("generic"));
  }

  const viewer = await getViewer();
  if (viewer && viewer.role === null) return go("/onboarding", nextQuery(next));
  return go(safeNext(next));
}

export async function signInWithGoogleAction(formData: FormData) {
  const loc = await locale();
  if (!googleEnabled()) return go("/login");
  const next = safeNext(formData.get("next"), "");
  const query = next ? `?next=${encodeURIComponent(next)}` : "";
  const result = await auth.api.signInSocial({
    body: {
      provider: "google",
      callbackURL: `/${loc}/auth/continue${query}`,
      errorCallbackURL: `/${loc}/login?error=google`,
    },
    headers: await headers(),
  });
  if (!result?.url) return go("/login", { error: "google" });
  nextRedirect(result.url);
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  return go("/");
}

// ─── Register ───────────────────────────────────────────────────────────────

async function afterRegister(email: string, next: string | undefined) {
  await setFlow({ email, purpose: "email-verification", next: safeNext(next, "") || undefined, sentAt: Date.now() });
  return go("/verify-email");
}

export async function registerWitnessAction(_prev: Result | null, formData: FormData): Promise<Result> {
  const parsed = registerWitnessSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { name, email, password, next } = parsed.data;

  const limit = await rateLimit("signUp", { ip: await clientIp(), email });
  if (!limit.ok) return throttled(limit);

  let result;
  try {
    result = await registerWithPassword({ name, email, password, locale: await locale(), role: "WITNESS" });
  } catch (error) {
    return registerError(error);
  }
  if (result.status === "exists") return emailExists();
  return afterRegister(email, next);
}

export async function registerJournalistAction(_prev: Result | null, formData: FormData): Promise<Result> {
  const parsed = registerJournalistSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { name, email, password, phone, affiliation, specialty, uploadId, next } = parsed.data;

  const limit = await rateLimit("signUp", { ip: await clientIp(), email });
  if (!limit.ok) return throttled(limit);

  const sessionHash = await uploadSessionHash();
  if (!sessionHash) return serviceErrorMessage(new ServiceError("upload-missing"));

  let result;
  try {
    result = await registerWithPassword({
      name,
      email,
      password,
      locale: await locale(),
      role: "JOURNALIST",
      journalist: { phone, affiliation, specialty, uploadId, uploadSessionHash: sessionHash },
    });
  } catch (error) {
    return registerError(error);
  }
  if (result.status === "exists") return emailExists();
  return afterRegister(email, next);
}

async function emailExists() {
  const tr = await t();
  return actionError(tr("checkFields"), { email: [tr("emailExists")] });
}

async function registerError(error: unknown) {
  if (error instanceof ServiceError) return serviceErrorMessage(error);
  const tr = await t();
  const code = apiCode(error);
  if (code === "PASSWORD_TOO_SHORT" || code === "PASSWORD_TOO_LONG") {
    return actionError(tr("checkFields"), { password: [tr("passwordShort")] });
  }
  console.error("[auth] register failed", error);
  return actionError(tr("generic"));
}

// ─── Email verification ─────────────────────────────────────────────────────

export async function verifyEmailAction(_prev: Result | null, formData: FormData): Promise<Result> {
  const flow = await getFlow("email-verification");
  const tr = await t();
  if (!flow) return actionError(tr("flowExpired"));

  const parsed = verifyEmailSchema.safeParse({ ...formToObject(formData), email: flow.email });
  if (!parsed.success) return invalid(parsed.error);

  const limit = await rateLimit("verifyOtp", { ip: await clientIp(), email: flow.email });
  if (!limit.ok) return throttled(limit);

  try {
    await auth.api.verifyEmailOTP({ body: { email: flow.email, otp: parsed.data.otp }, headers: await headers() });
  } catch (error) {
    return otpError(error);
  }

  await clearFlow();
  return go("/welcome", nextQuery(flow.next));
}

async function otpError(error: unknown) {
  const tr = await t();
  switch (apiCode(error)) {
    case "INVALID_OTP":
      return actionError(tr("otpWrong"), { otp: [tr("otpWrong")] });
    case "OTP_EXPIRED":
      return actionError(tr("otpExpired"), { otp: [tr("otpExpired")] });
    case "TOO_MANY_ATTEMPTS":
      return actionError(tr("otpLocked"), { otp: [tr("otpLocked")] });
    default:
      console.error("[auth] otp verification failed", error);
      return actionError(tr("generic"));
  }
}

/** Resends the OTP for the current flow. Cooldown is per email + purpose (60 s). */
export async function resendOtpAction(): Promise<Result<{ retryAfterSec: number }>> {
  const flow = await getFlow();
  const tr = await t();
  if (!flow) return actionError(tr("flowExpired"));

  const limit = await rateLimit("sendOtp", { ip: await clientIp(), email: flow.email }, `:${flow.purpose}`);
  if (!limit.ok) return throttled(limit);

  if (flow.purpose === "email-verification") {
    await auth.api.sendVerificationOTP({ body: { email: flow.email, type: "email-verification" } });
  } else {
    await auth.api.requestPasswordResetEmailOTP({ body: { email: flow.email } });
  }
  await setFlow({ ...flow, sentAt: Date.now() });
  return { ok: true, message: (await getTranslations("auth.otp"))("resent"), data: { retryAfterSec: 60 } };
}

// ─── Forgot / reset password ────────────────────────────────────────────────

export async function forgotPasswordAction(_prev: Result | null, formData: FormData): Promise<Result> {
  const parsed = forgotPasswordSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { email } = parsed.data;

  // Limits depend only on IP and the typed email — never on whether the account exists.
  const limit = await rateLimit("forgotPassword", { ip: await clientIp(), email });
  if (!limit.ok) return throttled(limit);
  await rateLimit("sendOtp", { ip: await clientIp(), email }, ":forget-password");

  // No-op for unknown emails; the email itself is sent after the response.
  await auth.api.requestPasswordResetEmailOTP({ body: { email } });
  await setFlow({ email, purpose: "forget-password", sentAt: Date.now() });
  return go("/forgot-password/verify");
}

export async function verifyResetOtpAction(_prev: Result | null, formData: FormData): Promise<Result> {
  const flow = await getFlow("forget-password");
  const tr = await t();
  if (!flow) return actionError(tr("flowExpired"));

  const parsed = verifyResetSchema.safeParse({ ...formToObject(formData), email: flow.email });
  if (!parsed.success) return invalid(parsed.error);

  const limit = await rateLimit("verifyOtp", { ip: await clientIp(), email: flow.email });
  if (!limit.ok) return throttled(limit);

  try {
    await auth.api.checkVerificationOTP({ body: { email: flow.email, type: "forget-password", otp: parsed.data.otp } });
  } catch (error) {
    // Unknown email + any code lands here too, with the same "wrong code" answer.
    if (apiCode(error) === "USER_NOT_FOUND") return actionError(tr("otpWrong"), { otp: [tr("otpWrong")] });
    return otpError(error);
  }

  const token = await exchangeResetOtpForGrant(flow.email);
  if (!token) return actionError(tr("otpWrong"), { otp: [tr("otpWrong")] });

  const loc = await locale();
  await setResetGrant(token, loc);
  await clearFlow();
  return go("/reset-password");
}

export async function resetPasswordAction(_prev: Result | null, formData: FormData): Promise<Result> {
  const parsed = resetPasswordSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const limit = await rateLimit("resetPassword", { ip: await clientIp() });
  if (!limit.ok) return throttled(limit);

  const token = await getResetGrant();
  const tr = await t();
  if (!token) return actionError(tr("resetExpired"));

  try {
    await resetPasswordWithGrant(token, parsed.data.password);
  } catch (error) {
    if (error instanceof ServiceError) return serviceErrorMessage(error);
    console.error("[auth] reset failed", error);
    return actionError(tr("generic"));
  }
  await clearResetGrant(await locale());
  return go("/welcome", { reason: "reset" });
}

// ─── Onboarding (Google sign-ups pick their account type) ───────────────────

async function onboardingViewer() {
  const viewer = await getViewer();
  if (!viewer) return go("/login");
  if (viewer.role !== null) return go("/");
  return viewer;
}

export async function onboardingWitnessAction(_prev: Result | null, formData: FormData): Promise<Result> {
  const viewer = await onboardingViewer();
  const parsed = onboardingWitnessSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const limit = await rateLimit("onboarding", { userId: viewer.id });
  if (!limit.ok) return throttled(limit);

  try {
    await finalizeAccount({ userId: viewer.id, role: "WITNESS", locale: await locale() });
  } catch (error) {
    if (error instanceof ServiceError) return serviceErrorMessage(error);
    throw error;
  }
  return go("/welcome", nextQuery(parsed.data.next));
}

export async function onboardingJournalistAction(_prev: Result | null, formData: FormData): Promise<Result> {
  const viewer = await onboardingViewer();
  const parsed = onboardingJournalistSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const limit = await rateLimit("onboarding", { userId: viewer.id });
  if (!limit.ok) return throttled(limit);

  const sessionHash = await uploadSessionHash();
  if (!sessionHash) return serviceErrorMessage(new ServiceError("upload-missing"));

  const { name, phone, affiliation, specialty, uploadId, next } = parsed.data;
  try {
    await finalizeAccount({
      userId: viewer.id,
      role: "JOURNALIST",
      locale: await locale(),
      name,
      journalist: { displayName: name, phone, affiliation, specialty, uploadId, uploadSessionHash: sessionHash },
    });
  } catch (error) {
    if (error instanceof ServiceError) return serviceErrorMessage(error);
    throw error;
  }
  return go("/welcome", nextQuery(next));
}

// ─── Journalist application ─────────────────────────────────────────────────

export async function resubmitApplicationAction(_prev: Result | null, formData: FormData): Promise<Result> {
  const viewer = await getViewer();
  const tr = await t();
  if (!viewer || viewer.role !== "JOURNALIST") return actionError(tr("notEditable"));

  const parsed = resubmitSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);

  const limit = await rateLimit("resubmit", { userId: viewer.id });
  if (!limit.ok) return throttled(limit);

  const { name, phone, affiliation, specialty, uploadId } = parsed.data;
  const sessionHash = uploadId ? await uploadSessionHash() : null;
  if (uploadId && !sessionHash) return serviceErrorMessage(new ServiceError("upload-missing"));

  try {
    await resubmitApplication({
      userId: viewer.id,
      displayName: name,
      phone,
      affiliation,
      specialty,
      newUpload: uploadId && sessionHash ? { uploadId, uploadSessionHash: sessionHash } : undefined,
    });
  } catch (error) {
    if (error instanceof ServiceError) return serviceErrorMessage(error);
    throw error;
  }
  return { ok: true, message: (await getTranslations("auth.application"))("resubmitted") };
}

// ─── Credential upload (step 1: reserve a private, random pathname) ─────────

export type BeginUploadResult = { uploadId: string; pathname: string; driver: "blob" | "local" };

export async function beginCredentialUploadAction(input: {
  name: string;
  size: number;
  type: string;
}): Promise<Result<BeginUploadResult>> {
  const tr = await t();
  const parsed = beginUploadSchema.safeParse(input);
  if (!parsed.success) return actionError(tr("credentialInvalid"));
  const { name, size, type } = parsed.data;

  if (size > CREDENTIAL_MAX_BYTES) return actionError(tr("credentialTooLarge"));
  if (!(CREDENTIAL_TYPES as readonly string[]).includes(type)) return actionError(tr("credentialType"));

  const limit = await rateLimit("uploadToken", { ip: await clientIp() });
  if (!limit.ok) return throttled(limit);

  const driver = storageDriver();
  if (!driver) return actionError(tr("uploadUnavailable"));

  const sessionHash = await ensureUploadSession();
  const upload = await db.credentialUpload.create({
    data: {
      pathname: newCredentialPathname(),
      displayName: sanitizeFileName(name),
      contentType: type,
      size,
      uploadSessionHash: sessionHash,
    },
  });
  return { ok: true, data: { uploadId: upload.id, pathname: upload.pathname, driver } };
}
