import "server-only";

import { z } from "zod";

/** An empty value (`KEY=` or an empty Vercel variable) counts as unset. */
const blankAsUnset = (value: unknown) => (value === "" ? undefined : value);
const optional = z.preprocess(blankAsUnset, z.string().min(1).optional());

const serverSchema = z.object({
  DATABASE_URL: z.url(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // Better Auth — signs cookies and tokens. `openssl rand -base64 32`.
  BETTER_AUTH_SECRET: z.string().min(32),

  // Google OAuth. Both or neither; without them the Google button is hidden.
  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,

  // Email. `console` prints to the terminal (dev), `file` writes to .test-mailbox (e2e).
  EMAIL_TRANSPORT: z.preprocess(blankAsUnset, z.enum(["resend", "console", "file"]).optional()),
  RESEND_API_KEY: optional,
  EMAIL_FROM: optional,

  // Private Vercel Blob store for journalist credentials.
  BLOB_READ_WRITE_TOKEN: optional,

  // Vercel Cron → /api/cron/cleanup.
  CRON_SECRET: optional,
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | undefined;

/** Server-only env, validated on first use so a missing key fails loudly where it is needed. */
export function serverEnv() {
  cached ??= serverSchema.parse(process.env);
  return cached;
}

export function googleEnabled() {
  const env = serverEnv();
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

export function emailTransport(): "resend" | "console" | "file" {
  const env = serverEnv();
  if (env.EMAIL_TRANSPORT) return env.EMAIL_TRANSPORT;
  return env.RESEND_API_KEY ? "resend" : "console";
}
