/**
 * Rate-limit policy. Pure data + key building so it can be unit tested; the
 * database-backed counter lives in `rate-limit.ts`.
 *
 * Every operation is limited on several independent scopes (IP, email,
 * IP+email, user) so rotating one value doesn't bypass the others.
 */

export type Scope = "ip" | "email" | "ipEmail" | "user";

export type Rule = { scope: Scope; max: number; windowSec: number };

export const LIMITS = {
  signIn: [
    { scope: "ipEmail", max: 10, windowSec: 600 },
    { scope: "ip", max: 30, windowSec: 600 },
    { scope: "email", max: 20, windowSec: 3600 },
  ],
  signUp: [
    { scope: "ip", max: 5, windowSec: 3600 },
    { scope: "email", max: 3, windowSec: 3600 },
  ],
  /** Applied per OTP purpose (the purpose is part of the operation name). */
  sendOtp: [
    { scope: "email", max: 1, windowSec: 60 },
    { scope: "email", max: 5, windowSec: 3600 },
    { scope: "ip", max: 20, windowSec: 3600 },
  ],
  verifyOtp: [
    { scope: "ip", max: 20, windowSec: 3600 },
    { scope: "email", max: 10, windowSec: 3600 },
  ],
  forgotPassword: [
    { scope: "email", max: 3, windowSec: 3600 },
    { scope: "ip", max: 10, windowSec: 3600 },
  ],
  resetPassword: [{ scope: "ip", max: 10, windowSec: 3600 }],
  uploadToken: [{ scope: "ip", max: 10, windowSec: 3600 }],
  onboarding: [{ scope: "user", max: 10, windowSec: 3600 }],
  resubmit: [{ scope: "user", max: 5, windowSec: 86_400 }],
} as const satisfies Record<string, readonly Rule[]>;

export type Operation = keyof typeof LIMITS;

export type Subject = { ip?: string | null; email?: string | null; userId?: string | null };

/** The raw (pre-hash) key for one rule, or null when the subject lacks that scope. */
export function ruleKey(op: string, rule: Rule, subject: Subject): string | null {
  const email = subject.email?.trim().toLowerCase() || null;
  const ip = subject.ip || null;
  const value = (() => {
    switch (rule.scope) {
      case "ip":
        return ip;
      case "email":
        return email;
      case "ipEmail":
        return ip && email ? `${ip}|${email}` : null;
      case "user":
        return subject.userId || null;
    }
  })();
  return value ? `${op}:${rule.scope}:${rule.windowSec}:${value}` : null;
}
