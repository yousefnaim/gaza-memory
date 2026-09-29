import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { emailOTP } from "better-auth/plugins";
import { cookies } from "next/headers";
import { after } from "next/server";

import { siteConfig } from "@/config/site";
import { db } from "@/lib/db";
import { sendOtpEmail, toLocale } from "@/lib/email";
import { serverEnv } from "@/lib/env";

const OTP_TTL_SEC = 10 * 60;

/** Locale cookie set by next-intl, when we are inside a request. */
async function cookieLocale() {
  try {
    return (await cookies()).get("NEXT_LOCALE")?.value;
  } catch {
    return undefined; // outside a request (e.g. scripts)
  }
}

/** Explicit per-environment origins — no wildcards. */
function trustedOrigins() {
  const origins = new Set([siteConfig.url]);
  if (process.env.NODE_ENV !== "production") origins.add("http://localhost:3000");
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) origins.add(`https://${process.env.VERCEL_URL}`);
  return [...origins];
}

/**
 * Better Auth HTTP endpoints we don't use. Every credential flow goes through
 * rate-limited Server Actions (`features/auth/actions.ts`) that call
 * `auth.api.*` directly — `disabledPaths` only affects the HTTP router, so
 * those server calls keep working while the public endpoints 404.
 */
const DISABLED_PATHS = [
  "/sign-up/email",
  "/sign-in/email",
  "/sign-in/email-otp",
  "/email-otp/send-verification-otp",
  "/email-otp/check-verification-otp",
  "/email-otp/verify-email",
  "/email-otp/request-password-reset",
  "/email-otp/reset-password",
  "/email-otp/request-email-change",
  "/email-otp/change-email",
  "/forget-password/email-otp",
  "/request-password-reset",
  "/reset-password",
  "/send-verification-email",
  "/verify-email",
  "/change-email",
  "/change-password",
  "/set-password",
  "/delete-user",
  "/update-user",
  "/link-social",
  "/unlink-account",
];

function createAuth() {
  const env = serverEnv();
  const google =
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
            prompt: "select_account" as const,
          },
        }
      : {};

  return betterAuth({
    appName: "Gaza Memory",
    baseURL: siteConfig.url,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: trustedOrigins(),
    database: prismaAdapter(db, { provider: "postgresql" }),
    disabledPaths: DISABLED_PATHS,

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      autoSignIn: false,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
    },
    emailVerification: {
      // OTP is sent explicitly by our service after the account is finalized.
      sendOnSignUp: false,
      autoSignInAfterVerification: true,
    },
    socialProviders: google,

    account: {
      accountLinking: {
        enabled: true,
        // Google is not "trusted" by name: linking requires Google to report
        // the email as verified. An unverified local account is still linked
        // (the Google owner proved the mailbox) but is first stripped of any
        // password/sessions it accrued — see `user.validateUserInfo`.
        trustedProviders: [],
        requireLocalEmailVerified: false,
      },
    },

    session: {
      expiresIn: 60 * 60 * 24 * 30, // remember me: 30 days, sliding
      updateAge: 60 * 60 * 24,
    },

    user: {
      additionalFields: {
        role: { type: "string", required: false, input: false },
        preferredLocale: { type: "string", required: false, input: false, defaultValue: "ar" },
        termsAcceptedAt: { type: "date", required: false, input: false },
        termsVersion: { type: "string", required: false, input: false },
        disabledAt: { type: "date", required: false, input: false },
      },
      async validateUserInfo({ user, source }) {
        // Pre-hijack protection: someone may have registered this email with a
        // password they control but never verified. When the real mailbox
        // owner links Google, drop that password and any sessions first.
        if (source.action !== "link-account" || typeof user.id !== "string") return;
        const local = await db.user.findUnique({ where: { id: user.id }, select: { emailVerified: true } });
        if (!local || local.emailVerified) return;
        await db.$transaction([
          db.account.deleteMany({ where: { userId: user.id, providerId: "credential" } }),
          db.session.deleteMany({ where: { userId: user.id } }),
        ]);
      },
    },

    databaseHooks: {
      session: {
        create: {
          // Disabled accounts can't start a session through any method.
          async before(session) {
            const user = await db.user.findUnique({ where: { id: session.userId }, select: { disabledAt: true } });
            if (user?.disabledAt) return false;
          },
        },
      },
      user: {
        create: {
          // New Google users get the UI locale they started from.
          async before(user) {
            const locale = toLocale(await cookieLocale());
            return { data: { ...user, preferredLocale: locale } };
          },
        },
      },
    },

    advanced: {
      ipAddress: { ipAddressHeaders: ["x-real-ip", "x-forwarded-for"] },
      // Emails leave after the response so their latency can't reveal whether an account exists.
      backgroundTasks: { handler: (promise) => after(() => promise) },
    },

    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: OTP_TTL_SEC,
        allowedAttempts: 5,
        storeOTP: "hashed",
        sendVerificationOnSignUp: false,
        overrideDefaultEmailVerification: true,
        async sendVerificationOTP({ email, otp, type }) {
          if (type !== "email-verification" && type !== "forget-password") return;
          const user = await db.user.findUnique({ where: { email }, select: { preferredLocale: true } });
          await sendOtpEmail({
            to: email,
            otp,
            purpose: type,
            locale: toLocale(user?.preferredLocale ?? (await cookieLocale())),
          });
        },
      }),
      nextCookies(), // must stay last: sets auth cookies from Server Actions
    ],
  });
}

type Auth = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as { auth?: Auth };

export const auth: Auth = globalForAuth.auth ?? createAuth();

if (process.env.NODE_ENV !== "production") globalForAuth.auth = auth;

export { OTP_TTL_SEC };
