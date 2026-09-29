import "server-only";

import { headers } from "next/headers";

import { db } from "@/lib/db";
import { serverEnv } from "@/lib/env";
import { LIMITS, ruleKey, type Operation, type Subject } from "@/lib/rate-limit-rules";
import { hmac } from "@/lib/tokens";

export type RateLimitResult = { ok: true } | { ok: false; retryAfterSec: number };

/** Client IP as seen by the platform proxy (Vercel sets both headers). */
export async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
}

/**
 * Counts one hit against every rule of `op` and reports whether any is over
 * its limit. Each counter is a single atomic upsert, so concurrent requests
 * can't slip past a limit.
 */
export async function rateLimit(op: Operation, subject: Subject, opSuffix = ""): Promise<RateLimitResult> {
  const secret = serverEnv().BETTER_AUTH_SECRET;
  let retryAfterSec = 0;

  for (const rule of LIMITS[op]) {
    const raw = ruleKey(op + opSuffix, rule, subject);
    if (!raw) continue;
    const key = hmac(secret, raw);
    const [row] = await db.$queryRaw<{ count: number; expiresAt: Date }[]>`
      INSERT INTO "throttle_window" ("key", "count", "windowStart", "expiresAt")
      VALUES (${key}, 1, now(), now() + make_interval(secs => ${rule.windowSec}::double precision))
      ON CONFLICT ("key") DO UPDATE SET
        "count"       = CASE WHEN "throttle_window"."expiresAt" <= now() THEN 1 ELSE "throttle_window"."count" + 1 END,
        "windowStart" = CASE WHEN "throttle_window"."expiresAt" <= now() THEN now() ELSE "throttle_window"."windowStart" END,
        "expiresAt"   = CASE WHEN "throttle_window"."expiresAt" <= now()
                             THEN now() + make_interval(secs => ${rule.windowSec}::double precision)
                             ELSE "throttle_window"."expiresAt" END
      RETURNING "count", "expiresAt"`;
    if (row && row.count > rule.max) {
      retryAfterSec = Math.max(retryAfterSec, Math.ceil((row.expiresAt.getTime() - Date.now()) / 1000));
    }
  }

  return retryAfterSec > 0 ? { ok: false, retryAfterSec } : { ok: true };
}
