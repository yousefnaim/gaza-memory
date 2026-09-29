import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** Hex sha256 — for storing one-time tokens without keeping the raw value. */
export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

/** Keyed hash for identifiers we must look up but should not store in clear (IPs, emails). */
export function hmac(secret: string, value: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

/** URL-safe random token (default 32 bytes of entropy). */
export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
