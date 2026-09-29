import "server-only";

import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { safeNext } from "@/lib/safe-next";
import { getViewer } from "@/lib/session";

import { getFlow, getResetGrant } from "./flow-cookies";
import { isResetGrantValid } from "./service";

const RESEND_COOLDOWN_SEC = 60;

async function go(href: string | { pathname: string; query?: Record<string, string> }): Promise<never> {
  return redirect({ href, locale: await getLocale() });
}

/** Guest-only screens (login, register…): signed-in users continue where they were going. */
export async function redirectIfSignedIn(next?: string) {
  const viewer = await getViewer();
  if (!viewer) return;
  if (viewer.role === null) return go("/onboarding");
  return go(safeNext(next));
}

/** OTP screens need the pending-flow cookie; returns the resend cooldown left. */
export async function requireFlow(purpose: "email-verification" | "forget-password") {
  const flow = await getFlow(purpose);
  if (!flow) return go(purpose === "email-verification" ? "/login" : "/forgot-password");
  const elapsed = Math.floor((Date.now() - flow.sentAt) / 1000);
  return { flow, cooldown: Math.max(0, RESEND_COOLDOWN_SEC - elapsed) };
}

export async function requireResetGrant() {
  if (!(await isResetGrantValid(await getResetGrant()))) return go("/forgot-password");
}

export async function getApplication(userId: string) {
  return db.journalistProfile.findUnique({
    where: { userId },
    select: {
      status: true,
      displayName: true,
      phone: true,
      affiliation: true,
      specialty: true,
      submittedAt: true,
      rejectionReason: true,
      credentialUpload: { select: { id: true, displayName: true } },
    },
  });
}
