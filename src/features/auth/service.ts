import "server-only";

import { headers } from "next/headers";
import { after } from "next/server";

import { TERMS_VERSION } from "@/config/legal";
import type { Prisma } from "@/generated/prisma/client";
import type { Locale } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { deleteObjects, objectSize, readPrefix } from "@/lib/credential-storage";
import { db } from "@/lib/db";
import { sendAccountExistsEmail } from "@/lib/email";
import { CREDENTIAL_MAX_BYTES, sniffCredentialType } from "@/lib/file-checks";
import { randomToken, sha256 } from "@/lib/tokens";

/*
 * Trusted server logic for account lifecycle. Invariants enforced here:
 * - `role` is only ever set by this module (never from client input), and
 *   never to ADMIN.
 * - Every user with a role has termsAcceptedAt, termsVersion and
 *   preferredLocale — whether they signed up with a password or Google.
 * - A JOURNALIST always has a JournalistProfile: role + profile + upload are
 *   written in one transaction. If it fails the user keeps role = null
 *   ("onboarding incomplete") and is routed to /onboarding.
 */

export class ServiceError extends Error {
  constructor(
    public code:
      "already-finalized" | "upload-invalid" | "upload-missing" | "not-rejected" | "grant-invalid" | "user-not-found",
  ) {
    super(code);
  }
}

const UPLOAD_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const RESET_GRANT_TTL_MS = 10 * 60 * 1000;

export type JournalistInput = {
  displayName: string;
  phone: string;
  affiliation: "INSTITUTION" | "FREELANCE";
  specialty: "FIELD_REPORTER" | "DOCUMENTATION_RESEARCHER";
  uploadId: string;
  uploadSessionHash: string;
};

// ─── Credential uploads ─────────────────────────────────────────────────────

/**
 * Confirms a TEMP upload belongs to this browser session, exists in storage,
 * is within the size limit, and is really a PDF/JPEG/PNG by its magic bytes.
 * Invalid files are deleted immediately. Returns the sniffed content type.
 */
export async function verifyUpload(uploadId: string, uploadSessionHash: string) {
  const upload = await db.credentialUpload.findFirst({
    where: {
      id: uploadId,
      uploadSessionHash,
      status: "TEMP",
      createdAt: { gt: new Date(Date.now() - UPLOAD_MAX_AGE_MS) },
    },
  });
  if (!upload) throw new ServiceError("upload-missing");

  const size = await objectSize(upload.pathname);
  const prefix = size ? await readPrefix(upload.pathname) : null;
  const sniffed = prefix ? sniffCredentialType(prefix) : null;

  if (!size || size > CREDENTIAL_MAX_BYTES || !sniffed) {
    await discardUpload(upload.id);
    throw new ServiceError(size ? "upload-invalid" : "upload-missing");
  }
  return { upload, size, contentType: sniffed };
}

/** Deletes a TEMP upload's object and row. Safe to call on missing uploads. */
export async function discardUpload(uploadId: string) {
  const upload = await db.credentialUpload.findUnique({ where: { id: uploadId } });
  if (!upload || upload.status !== "TEMP") return;
  await deleteObjects([upload.pathname]);
  await db.credentialUpload.deleteMany({ where: { id: uploadId, status: "TEMP" } });
}

async function attachUpload(
  tx: Prisma.TransactionClient,
  userId: string,
  uploadId: string,
  uploadSessionHash: string,
  verified: { size: number; contentType: string },
) {
  const { count } = await tx.credentialUpload.updateMany({
    where: { id: uploadId, uploadSessionHash, status: "TEMP" },
    data: {
      status: "ATTACHED",
      userId,
      attachedAt: new Date(),
      size: verified.size,
      contentType: verified.contentType,
    },
  });
  if (count !== 1) throw new ServiceError("upload-missing");
}

// ─── Finalizing an account (password sign-up and Google onboarding) ─────────

/**
 * The one place a role is assigned. Runs in a single transaction and only
 * succeeds while `role` is still null, so a double submit can't create two
 * profiles or flip an existing role.
 */
export async function finalizeAccount(input: {
  userId: string;
  role: "WITNESS" | "JOURNALIST";
  locale: Locale;
  name?: string;
  journalist?: JournalistInput;
}) {
  const verified = input.journalist
    ? await verifyUpload(input.journalist.uploadId, input.journalist.uploadSessionHash)
    : null;

  await db.$transaction(async (tx) => {
    const { count } = await tx.user.updateMany({
      where: { id: input.userId, role: null },
      data: {
        role: input.role,
        termsAcceptedAt: new Date(),
        termsVersion: TERMS_VERSION,
        preferredLocale: input.locale,
        ...(input.name ? { name: input.name } : {}),
      },
    });
    if (count !== 1) throw new ServiceError("already-finalized");

    if (input.role === "JOURNALIST" && input.journalist && verified) {
      const j = input.journalist;
      await attachUpload(tx, input.userId, j.uploadId, j.uploadSessionHash, verified);
      const profile = await tx.journalistProfile.create({
        data: {
          userId: input.userId,
          displayName: j.displayName,
          phone: j.phone,
          affiliation: j.affiliation,
          specialty: j.specialty,
          credentialUploadId: j.uploadId,
          status: "PENDING",
          submittedAt: new Date(),
        },
      });
      await tx.journalistReview.create({
        data: { profileId: profile.id, event: "SUBMITTED", toStatus: "PENDING", actorId: input.userId },
      });
    }
  });
}

export type RegisterResult = { status: "created" | "exists" };

/**
 * Email + password sign-up. The response is identical whether or not the
 * email already has an account: an existing owner gets an "account exists"
 * email instead of an OTP, so the form never reveals registered emails.
 */
export async function registerWithPassword(input: {
  name: string;
  email: string;
  password: string;
  locale: Locale;
  role: "WITNESS" | "JOURNALIST";
  journalist?: Omit<JournalistInput, "displayName">;
}): Promise<RegisterResult> {
  const existing = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });

  const onExisting = async () => {
    if (input.journalist) await discardUpload(input.journalist.uploadId);
    after(() => sendAccountExistsEmail({ to: input.email, locale: input.locale }));
    return { status: "exists" } as const;
  };
  if (existing) return onExisting();

  // Validate the file before creating anything, so a bad upload doesn't leave a half-made account.
  if (input.journalist) await verifyUpload(input.journalist.uploadId, input.journalist.uploadSessionHash);

  const result = await auth.api.signUpEmail({
    body: { name: input.name, email: input.email, password: input.password },
    headers: await headers(),
  });

  // With email verification on, Better Auth answers a duplicate (e.g. a
  // concurrent sign-up) with a synthetic user that isn't in the database.
  const created = await db.user.findUnique({ where: { id: result.user.id }, select: { id: true } });
  if (!created) return onExisting();

  await finalizeAccount({
    userId: created.id,
    role: input.role,
    locale: input.locale,
    journalist: input.journalist ? { ...input.journalist, displayName: input.name } : undefined,
  });

  await auth.api.sendVerificationOTP({ body: { email: input.email, type: "email-verification" } });
  return { status: "created" };
}

// ─── Journalist application lifecycle ───────────────────────────────────────

/** REJECTED → PENDING with edited details and, optionally, a replacement file. */
export async function resubmitApplication(input: {
  userId: string;
  displayName: string;
  phone: string;
  affiliation: JournalistInput["affiliation"];
  specialty: JournalistInput["specialty"];
  newUpload?: { uploadId: string; uploadSessionHash: string };
}) {
  const verified = input.newUpload
    ? await verifyUpload(input.newUpload.uploadId, input.newUpload.uploadSessionHash)
    : null;

  const replaced = await db.$transaction(async (tx) => {
    const profile = await tx.journalistProfile.findUnique({
      where: { userId: input.userId },
      include: { credentialUpload: true },
    });
    if (!profile || profile.status !== "REJECTED") throw new ServiceError("not-rejected");

    if (input.newUpload && verified) {
      await attachUpload(tx, input.userId, input.newUpload.uploadId, input.newUpload.uploadSessionHash, verified);
    }

    const { count } = await tx.journalistProfile.updateMany({
      where: { id: profile.id, status: "REJECTED" },
      data: {
        displayName: input.displayName,
        phone: input.phone,
        affiliation: input.affiliation,
        specialty: input.specialty,
        ...(input.newUpload ? { credentialUploadId: input.newUpload.uploadId } : {}),
        status: "PENDING",
        submittedAt: new Date(),
        rejectionReason: null,
      },
    });
    if (count !== 1) throw new ServiceError("not-rejected");

    await tx.journalistReview.create({
      data: {
        profileId: profile.id,
        event: "RESUBMITTED",
        fromStatus: "REJECTED",
        toStatus: "PENDING",
        actorId: input.userId,
      },
    });

    if (input.newUpload) {
      await tx.credentialUpload.delete({ where: { id: profile.credentialUploadId } });
      return profile.credentialUpload.pathname;
    }
    return null;
  });

  // The old file goes only after the new one is attached and committed.
  if (replaced) await deleteObjects([replaced]).catch((e) => console.error("[resubmit] old blob delete failed", e));
}

// ─── Password reset grants ──────────────────────────────────────────────────

/**
 * After a correct reset OTP: consume the OTP atomically and issue a one-time
 * grant. Only the grant's hash is stored; the raw token goes to an httpOnly
 * cookie. Returns null if the OTP was already consumed (concurrent request).
 */
export async function exchangeResetOtpForGrant(email: string) {
  const ctx = await auth.$context;
  const consumed = await ctx.internalAdapter.consumeVerificationValue(`forget-password-otp-${email}`);
  if (!consumed) return null;

  const user = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) return null;

  const token = randomToken();
  await db.passwordResetGrant.create({
    data: { tokenHash: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + RESET_GRANT_TTL_MS) },
  });
  return token;
}

/** Whether a grant token is currently valid (for guarding the page). */
export async function isResetGrantValid(token: string | undefined) {
  if (!token) return false;
  const grant = await db.passwordResetGrant.findUnique({ where: { tokenHash: sha256(token) } });
  return !!grant && !grant.usedAt && grant.expiresAt > new Date();
}

/**
 * Uses the grant (once) to set a new password. Works for Google-only
 * accounts too (creates the credential account). Marks the email verified
 * (ownership was proven by the OTP) and revokes every session.
 */
export async function resetPasswordWithGrant(token: string, newPassword: string) {
  const tokenHash = sha256(token);
  const { count } = await db.passwordResetGrant.updateMany({
    where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
    data: { usedAt: new Date() },
  });
  if (count !== 1) throw new ServiceError("grant-invalid");

  const grant = await db.passwordResetGrant.findUniqueOrThrow({ where: { tokenHash } });
  const ctx = await auth.$context;
  const hash = await ctx.password.hash(newPassword);

  await db.$transaction(async (tx) => {
    const credential = await tx.account.findFirst({ where: { userId: grant.userId, providerId: "credential" } });
    if (credential) {
      await tx.account.update({ where: { id: credential.id }, data: { password: hash } });
    } else {
      await tx.account.create({
        data: {
          id: ctx.generateId({ model: "account" }) || randomToken(16),
          userId: grant.userId,
          accountId: grant.userId,
          providerId: "credential",
          password: hash,
        },
      });
    }
    await tx.user.update({ where: { id: grant.userId }, data: { emailVerified: true } });
    await tx.session.deleteMany({ where: { userId: grant.userId } });
    await tx.passwordResetGrant.deleteMany({ where: { userId: grant.userId, usedAt: null } });
  });
}

// ─── Deletion ───────────────────────────────────────────────────────────────

/**
 * Deletes a user and every private file they own. Files go first; if storage
 * deletion fails the user is kept so the next run retries — a personal file
 * is never orphaned. DB rows (profile, reviews, uploads, sessions, accounts)
 * cascade from the user.
 */
export async function purgeUser(userId: string) {
  const uploads = await db.credentialUpload.findMany({ where: { userId }, select: { pathname: true } });
  await deleteObjects(uploads.map((u) => u.pathname));
  await db.user.delete({ where: { id: userId } });
}
