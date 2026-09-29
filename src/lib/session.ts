import "server-only";

import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { cache } from "react";

import { redirect } from "@/i18n/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { can, type Actor, type Capability, type JournalistStatus, type Role } from "@/lib/permissions";

export type Viewer = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  emailVerified: boolean;
  role: Role | null;
  preferredLocale: string;
  termsAcceptedAt: Date | null;
  disabledAt: Date | null;
  journalistStatus: JournalistStatus | null;
};

/**
 * The signed-in user for this request, or null. Reads role/status fresh from
 * the database (never from a cached cookie) so role changes, approvals and
 * disabling take effect immediately. A disabled user is signed out everywhere.
 */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      emailVerified: true,
      role: true,
      preferredLocale: true,
      termsAcceptedAt: true,
      disabledAt: true,
      journalistProfile: { select: { status: true } },
    },
  });
  if (!user) return null;

  if (user.disabledAt) {
    await db.session.deleteMany({ where: { userId: user.id } });
    return null;
  }
  // Sessions only exist after verification; re-check anyway.
  if (!user.emailVerified) return null;

  const { journalistProfile, ...rest } = user;
  return { ...rest, journalistStatus: journalistProfile?.status ?? null };
});

export function toActor(viewer: Viewer | null): Actor {
  if (!viewer) return null;
  return {
    role: viewer.role,
    emailVerified: viewer.emailVerified,
    disabledAt: viewer.disabledAt,
    journalistStatus: viewer.journalistStatus,
  };
}

async function toLogin(next?: string): Promise<never> {
  const locale = await getLocale();
  return redirect({ href: next ? { pathname: "/login", query: { next } } : "/login", locale });
}

async function goto(pathname: string): Promise<never> {
  const locale = await getLocale();
  return redirect({ href: pathname, locale });
}

/** A verified, active user who finished onboarding. */
export async function requireUser(next?: string) {
  const viewer = await getViewer();
  if (!viewer) return toLogin(next);
  if (viewer.role === null) return goto("/onboarding");
  return viewer as Viewer & { role: Role };
}

/** Signed in (e.g. via Google) but hasn't picked an account type yet. */
export async function requireOnboarding() {
  const viewer = await getViewer();
  if (!viewer) return toLogin();
  if (viewer.role !== null) return goto("/");
  return viewer;
}

export async function requireRole(role: Role, next?: string) {
  const viewer = await requireUser(next);
  if (viewer.role !== role) notFound();
  return viewer;
}

/** Journalist features need both the role and an APPROVED application. */
export async function requireApprovedJournalist(next?: string) {
  const viewer = await requireUser(next);
  if (viewer.role !== "JOURNALIST") notFound();
  if (viewer.journalistStatus !== "APPROVED") return goto("/account/application");
  return viewer;
}

export async function requireAdmin() {
  const viewer = await requireUser();
  if (viewer.role !== "ADMIN") notFound();
  return viewer;
}

/** Non-redirecting check for Server Actions and route handlers. */
export async function viewerCan(capability: Capability) {
  const viewer = await getViewer();
  return { viewer, allowed: can(toActor(viewer), capability) };
}
