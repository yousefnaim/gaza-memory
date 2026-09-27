import "server-only";

import { z } from "zod";

const serverSchema = z.object({
  DATABASE_URL: z.url(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

let cached: z.infer<typeof serverSchema> | undefined;

/** Server-only env, validated on first use so a missing key fails loudly where it is needed. */
export function serverEnv() {
  cached ??= serverSchema.parse(process.env);
  return cached;
}
