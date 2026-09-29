import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { TERMS_VERSION } from "@/config/legal";
import { auth } from "@/lib/auth";
import { newCredentialPathname, writeLocal } from "@/lib/credential-storage";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { sha256 } from "@/lib/tokens";

import {
  exchangeResetOtpForGrant,
  finalizeAccount,
  purgeUser,
  registerWithPassword,
  resetPasswordWithGrant,
  resubmitApplication,
  ServiceError,
} from "./service";

/*
 * Service-level integration tests against the Neon "test" branch
 * (.env.test.local). Every test uses its own @int.test emails; all of them
 * are purged afterwards.
 */

const RUN = randomUUID().slice(0, 8);
const email = (name: string) => `${name}.${RUN}@int.test`;
const SESSION = sha256(`upload-session-${RUN}`);
const PDF = new TextEncoder().encode("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");

function stream(bytes: Uint8Array) {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  });
}

async function makeUpload(bytes: Uint8Array = PDF, uploadSessionHash = SESSION) {
  const pathname = newCredentialPathname();
  await writeLocal(pathname, stream(bytes), 10 * 1024 * 1024);
  return db.credentialUpload.create({
    data: { pathname, displayName: "card.pdf", contentType: "application/pdf", size: bytes.length, uploadSessionHash },
  });
}

const localFile = (pathname: string) => path.join(process.cwd(), ".private-uploads", pathname);

async function makeUser(name: string, overrides: { emailVerified?: boolean } = {}) {
  return db.user.create({
    data: { id: randomUUID(), name, email: email(name), emailVerified: overrides.emailVerified ?? true },
  });
}

const journalistInput = (uploadId: string) => ({
  displayName: "Ahmad",
  phone: "+970591234567",
  affiliation: "FREELANCE" as const,
  specialty: "FIELD_REPORTER" as const,
  uploadId,
  uploadSessionHash: SESSION,
});

beforeAll(async () => {
  await db.$queryRaw`SELECT 1`;
});

afterAll(async () => {
  const users = await db.user.findMany({ where: { email: { endsWith: `.${RUN}@int.test` } }, select: { id: true } });
  for (const user of users) await purgeUser(user.id).catch(() => undefined);
  await db.credentialUpload.deleteMany({ where: { uploadSessionHash: SESSION } });
  await db.$disconnect();
});

describe("registration", () => {
  it("creates a witness with role, terms and locale in one step, and sends an OTP", async () => {
    const result = await registerWithPassword({
      name: "Witness",
      email: email("witness"),
      password: "Gaza2026pass",
      locale: "en",
      role: "WITNESS",
    });
    expect(result.status).toBe("created");

    const user = await db.user.findUniqueOrThrow({ where: { email: email("witness") } });
    expect(user).toMatchObject({
      role: "WITNESS",
      termsVersion: TERMS_VERSION,
      preferredLocale: "en",
      emailVerified: false,
    });
    expect(user.termsAcceptedAt).toBeInstanceOf(Date);

    const otp = await db.verification.findFirst({
      where: { identifier: `email-verification-otp-${email("witness")}` },
    });
    expect(otp).not.toBeNull();
    expect(otp!.value).not.toMatch(/^\d{6}:/); // stored hashed, never the raw code
  });

  it("answers an existing email exactly like a new one, without creating anything", async () => {
    const before = await db.user.count();
    const result = await registerWithPassword({
      name: "Someone else",
      email: email("witness"),
      password: "Another2026",
      locale: "ar",
      role: "WITNESS",
    });
    expect(result.status).toBe("exists");
    expect(await db.user.count()).toBe(before);
  });

  it("never lets the public sign-up set a role", async () => {
    await expect(
      auth.api.signUpEmail({
        body: { name: "Mallory", email: email("mallory"), password: "Mallory2026", role: "ADMIN" } as never,
      }),
    ).rejects.toThrow();
    expect(await db.user.findUnique({ where: { email: email("mallory") } })).toBeNull();
  });
});

describe("journalist invariant (role JOURNALIST ⇒ profile)", () => {
  it("writes role, profile, upload and SUBMITTED event together", async () => {
    const user = await makeUser("journalist");
    const upload = await makeUpload();
    await finalizeAccount({
      userId: user.id,
      role: "JOURNALIST",
      locale: "ar",
      journalist: journalistInput(upload.id),
    });

    const profile = await db.journalistProfile.findUniqueOrThrow({
      where: { userId: user.id },
      include: { reviews: true, credentialUpload: true },
    });
    expect(profile.status).toBe("PENDING");
    expect(profile.reviews.map((r) => r.event)).toEqual(["SUBMITTED"]);
    expect(profile.credentialUpload).toMatchObject({ status: "ATTACHED", userId: user.id });
  });

  it("leaves the user without a role when the file is not a real PDF/image", async () => {
    const user = await makeUser("badfile");
    const upload = await makeUpload(new TextEncoder().encode("<svg onload=alert(1)>"));
    await expect(
      finalizeAccount({ userId: user.id, role: "JOURNALIST", locale: "ar", journalist: journalistInput(upload.id) }),
    ).rejects.toMatchObject({ code: "upload-invalid" });

    expect((await db.user.findUniqueOrThrow({ where: { id: user.id } })).role).toBeNull();
    expect(await db.journalistProfile.findUnique({ where: { userId: user.id } })).toBeNull();
    expect(await db.credentialUpload.findUnique({ where: { id: upload.id } })).toBeNull();
    expect(existsSync(localFile(upload.pathname))).toBe(false);
  });

  it("rejects an upload reserved by another browser", async () => {
    const user = await makeUser("stranger");
    const upload = await makeUpload(PDF, sha256("someone-else"));
    await expect(
      finalizeAccount({ userId: user.id, role: "JOURNALIST", locale: "ar", journalist: journalistInput(upload.id) }),
    ).rejects.toMatchObject({ code: "upload-missing" });
    await db.credentialUpload.delete({ where: { id: upload.id } });
  });

  it("creates exactly one profile under a concurrent double submit", async () => {
    const user = await makeUser("race");
    const [a, b] = await Promise.all([makeUpload(), makeUpload()]);
    const results = await Promise.allSettled([
      finalizeAccount({ userId: user.id, role: "JOURNALIST", locale: "ar", journalist: journalistInput(a.id) }),
      finalizeAccount({ userId: user.id, role: "JOURNALIST", locale: "ar", journalist: journalistInput(b.id) }),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await db.journalistProfile.count({ where: { userId: user.id } })).toBe(1);
  });
});

describe("Google onboarding parity", () => {
  it("stores the same terms/locale data as a password sign-up, and only once", async () => {
    const user = await makeUser("google"); // as created by the OAuth callback: verified, no role
    await finalizeAccount({ userId: user.id, role: "WITNESS", locale: "en" });
    const saved = await db.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(saved).toMatchObject({ role: "WITNESS", termsVersion: TERMS_VERSION, preferredLocale: "en" });
    expect(saved.termsAcceptedAt).toBeInstanceOf(Date);

    await expect(finalizeAccount({ userId: user.id, role: "WITNESS", locale: "en" })).rejects.toBeInstanceOf(
      ServiceError,
    );
  });

  it("no user with a role is missing terms or locale (database-wide invariant)", async () => {
    const broken = await db.user.count({
      where: { role: { not: null }, OR: [{ termsAcceptedAt: null }, { termsVersion: null }] },
    });
    const journalistsWithoutProfile = await db.user.count({ where: { role: "JOURNALIST", journalistProfile: null } });
    expect(broken).toBe(0);
    expect(journalistsWithoutProfile).toBe(0);
  });
});

describe("Google account linking policy", () => {
  it("strips a squatter's password and sessions from an unverified account before linking", async () => {
    const user = await makeUser("squatted", { emailVerified: false });
    await db.account.create({
      data: { id: randomUUID(), userId: user.id, providerId: "credential", accountId: user.id, password: "x" },
    });
    await db.session.create({
      data: { id: randomUUID(), token: randomUUID(), userId: user.id, expiresAt: new Date(Date.now() + 3_600_000) },
    });

    await auth.options.user!.validateUserInfo!({
      user: { id: user.id, email: user.email },
      source: { action: "link-account", method: "oauth" },
    } as never);

    expect(await db.account.count({ where: { userId: user.id, providerId: "credential" } })).toBe(0);
    expect(await db.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it("leaves a verified account's password alone", async () => {
    const user = await makeUser("verified-owner");
    await db.account.create({
      data: { id: randomUUID(), userId: user.id, providerId: "credential", accountId: user.id, password: "x" },
    });
    await auth.options.user!.validateUserInfo!({
      user: { id: user.id },
      source: { action: "link-account", method: "oauth" },
    } as never);
    expect(await db.account.count({ where: { userId: user.id, providerId: "credential" } })).toBe(1);
  });
});

describe("disabled accounts", () => {
  it("cannot start a session", async () => {
    const ctx = await auth.$context;
    const user = await makeUser("disabled");
    await db.user.update({ where: { id: user.id }, data: { disabledAt: new Date() } });
    const session = await ctx.internalAdapter.createSession(user.id).catch(() => null);
    expect(session ?? null).toBeNull();
    expect(await db.session.count({ where: { userId: user.id } })).toBe(0);
  });
});

describe("password reset grant", () => {
  it("works once, never twice, and revokes every session", async () => {
    const ctx = await auth.$context;
    const user = await makeUser("reset");
    await db.session.create({
      data: { id: randomUUID(), token: randomUUID(), userId: user.id, expiresAt: new Date(Date.now() + 3_600_000) },
    });
    await ctx.internalAdapter.createVerificationValue({
      identifier: `forget-password-otp-${user.email}`,
      value: "hashed:0",
      expiresAt: new Date(Date.now() + 600_000),
    });

    const token = await exchangeResetOtpForGrant(user.email);
    expect(token).toBeTruthy();
    expect(await exchangeResetOtpForGrant(user.email)).toBeNull(); // OTP consumed

    await resetPasswordWithGrant(token!, "Fresh2026pass");
    await expect(resetPasswordWithGrant(token!, "Again2026pass")).rejects.toMatchObject({ code: "grant-invalid" });

    const credential = await db.account.findFirstOrThrow({ where: { userId: user.id, providerId: "credential" } });
    expect(await ctx.password.verify({ hash: credential.password!, password: "Fresh2026pass" })).toBe(true);
    expect(await db.session.count({ where: { userId: user.id } })).toBe(0);
    expect((await db.passwordResetGrant.findFirstOrThrow({ where: { userId: user.id } })).tokenHash).toBe(
      sha256(token!),
    );
  });

  it("rejects an expired grant", async () => {
    const user = await makeUser("expired");
    const token = randomUUID();
    await db.passwordResetGrant.create({
      data: { tokenHash: sha256(token), userId: user.id, expiresAt: new Date(Date.now() - 1000) },
    });
    await expect(resetPasswordWithGrant(token, "Fresh2026pass")).rejects.toMatchObject({ code: "grant-invalid" });
  });
});

describe("rejection and resubmission", () => {
  it("returns a rejected application to review, swaps the file and keeps history", async () => {
    const user = await makeUser("resubmit");
    const first = await makeUpload();
    await finalizeAccount({ userId: user.id, role: "JOURNALIST", locale: "ar", journalist: journalistInput(first.id) });
    await db.journalistProfile.update({
      where: { userId: user.id },
      data: { status: "REJECTED", rejectionReason: "unclear", reviewedAt: new Date() },
    });

    const second = await makeUpload();
    await resubmitApplication({
      userId: user.id,
      displayName: "Ahmad K.",
      phone: "+970591111111",
      affiliation: "INSTITUTION",
      specialty: "DOCUMENTATION_RESEARCHER",
      newUpload: { uploadId: second.id, uploadSessionHash: SESSION },
    });

    const profile = await db.journalistProfile.findUniqueOrThrow({
      where: { userId: user.id },
      include: { reviews: true },
    });
    expect(profile).toMatchObject({ status: "PENDING", rejectionReason: null, credentialUploadId: second.id });
    expect(profile.reviews.map((r) => r.event).sort()).toEqual(["RESUBMITTED", "SUBMITTED"]);
    expect(existsSync(localFile(first.pathname))).toBe(false);
    expect(await db.credentialUpload.findUnique({ where: { id: first.id } })).toBeNull();

    await expect(
      resubmitApplication({
        userId: user.id,
        displayName: "x",
        phone: "+970591111111",
        affiliation: "FREELANCE",
        specialty: "FIELD_REPORTER",
      }),
    ).rejects.toMatchObject({ code: "not-rejected" });
  });
});

describe("purgeUser (cleanup of unverified accounts)", () => {
  it("deletes the private file first, then the user and everything linked", async () => {
    const user = await makeUser("purge", { emailVerified: false });
    const upload = await makeUpload();
    await finalizeAccount({
      userId: user.id,
      role: "JOURNALIST",
      locale: "ar",
      journalist: journalistInput(upload.id),
    });

    await purgeUser(user.id);
    expect(existsSync(localFile(upload.pathname))).toBe(false);
    expect(await db.user.findUnique({ where: { id: user.id } })).toBeNull();
    expect(await db.credentialUpload.findUnique({ where: { id: upload.id } })).toBeNull();
    expect(await db.journalistProfile.findUnique({ where: { userId: user.id } })).toBeNull();
  });

  it("keeps the user when the file can't be deleted, so the next run retries", async () => {
    const user = await makeUser("purge-fail", { emailVerified: false });
    await db.credentialUpload.create({
      data: {
        pathname: "../outside-storage",
        displayName: "x",
        contentType: "application/pdf",
        size: 1,
        uploadSessionHash: SESSION,
        status: "ATTACHED",
        userId: user.id,
      },
    });
    await expect(purgeUser(user.id)).rejects.toThrow();
    expect(await db.user.findUnique({ where: { id: user.id } })).not.toBeNull();
    await db.credentialUpload.deleteMany({ where: { userId: user.id } });
  });
});

describe("rate limiting", () => {
  it("never lets concurrent requests exceed the limit", async () => {
    const subject = { userId: `rl-${RUN}` };
    const results = await Promise.all(Array.from({ length: 20 }, () => rateLimit("resubmit", subject)));
    expect(results.filter((r) => r.ok)).toHaveLength(5); // resubmit: 5 per day per user
    const blocked = results.find((r) => !r.ok);
    expect(blocked && !blocked.ok && blocked.retryAfterSec).toBeGreaterThan(0);
  });
});
