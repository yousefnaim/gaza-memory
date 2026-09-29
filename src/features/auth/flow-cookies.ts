import "server-only";

import { cookies } from "next/headers";

import { serverEnv } from "@/lib/env";
import { hmac, randomToken, safeEqual, sha256 } from "@/lib/tokens";

/*
 * Short-lived, httpOnly cookies that carry auth-flow state between screens,
 * so emails never appear in URLs (history, logs, referrers).
 */

const secure = process.env.NODE_ENV === "production";

// ─── Pending verification (which email the OTP screen is for) ───────────────

const FLOW_COOKIE = "gm_auth_flow";
const FLOW_TTL_SEC = 30 * 60;

export type FlowState = {
  email: string;
  purpose: "email-verification" | "forget-password";
  next?: string;
  /** Epoch ms when the last OTP was sent — drives the resend countdown. */
  sentAt: number;
};

function sign(payload: string) {
  return hmac(serverEnv().BETTER_AUTH_SECRET, `flow:${payload}`);
}

export async function setFlow(state: FlowState) {
  const payload = Buffer.from(JSON.stringify(state)).toString("base64url");
  (await cookies()).set(FLOW_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: FLOW_TTL_SEC,
  });
}

export async function getFlow(purpose?: FlowState["purpose"]): Promise<FlowState | null> {
  const raw = (await cookies()).get(FLOW_COOKIE)?.value;
  if (!raw) return null;
  const [payload, signature] = raw.split(".");
  if (!payload || !signature || !safeEqual(sign(payload), signature)) return null;
  try {
    const state = JSON.parse(Buffer.from(payload, "base64url").toString()) as FlowState;
    if (purpose && state.purpose !== purpose) return null;
    return state;
  } catch {
    return null;
  }
}

export async function clearFlow() {
  (await cookies()).delete(FLOW_COOKIE);
}

// ─── Password reset grant ───────────────────────────────────────────────────

const GRANT_COOKIE = "gm_reset_grant";

export async function setResetGrant(token: string, locale: string) {
  (await cookies()).set(GRANT_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: `/${locale}/reset-password`,
    maxAge: 10 * 60,
  });
}

export async function getResetGrant() {
  return (await cookies()).get(GRANT_COOKIE)?.value;
}

export async function clearResetGrant(locale: string) {
  (await cookies()).delete({ name: GRANT_COOKIE, path: `/${locale}/reset-password` });
}

// ─── Upload session (binds TEMP uploads to the browser that made them) ──────

const UPLOAD_COOKIE = "gm_upload_session";

/** Hash of this browser's upload session, creating the session if needed. */
export async function ensureUploadSession() {
  const jar = await cookies();
  let token = jar.get(UPLOAD_COOKIE)?.value;
  if (!token) {
    token = randomToken();
    jar.set(UPLOAD_COOKIE, token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 24 * 60 * 60 });
  }
  return sha256(token);
}

export async function uploadSessionHash() {
  const token = (await cookies()).get(UPLOAD_COOKIE)?.value;
  return token ? sha256(token) : null;
}
