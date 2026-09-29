import { purgeUser } from "@/features/auth/service";
import { deleteObjects } from "@/lib/credential-storage";
import { db } from "@/lib/db";
import { serverEnv } from "@/lib/env";
import { safeEqual } from "@/lib/tokens";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Daily housekeeping (Vercel Cron, see vercel.json):
 * - TEMP credential uploads older than 24 h (object + row)
 * - unverified accounts older than 7 days, with their private files
 * - expired rate-limit windows, OTP records and reset grants
 */
export async function GET(request: Request) {
  const secret = serverEnv().CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret || !safeEqual(header, `Bearer ${secret}`)) return new Response("Unauthorized", { status: 401 });

  const now = Date.now();
  const report = { tempUploads: 0, unverifiedUsers: 0, failedUsers: 0, throttle: 0, verifications: 0, grants: 0 };

  const staleUploads = await db.credentialUpload.findMany({
    where: { status: "TEMP", createdAt: { lt: new Date(now - DAY_MS) } },
    select: { id: true, pathname: true },
    take: 500,
  });
  if (staleUploads.length) {
    await deleteObjects(staleUploads.map((u) => u.pathname));
    const { count } = await db.credentialUpload.deleteMany({
      where: { id: { in: staleUploads.map((u) => u.id) }, status: "TEMP" },
    });
    report.tempUploads = count;
  }

  const unverified = await db.user.findMany({
    where: { emailVerified: false, createdAt: { lt: new Date(now - 7 * DAY_MS) } },
    select: { id: true },
    take: 200,
  });
  for (const user of unverified) {
    try {
      await purgeUser(user.id);
      report.unverifiedUsers++;
    } catch (error) {
      // Storage failed: keep the user so the next run retries — never orphan a file.
      report.failedUsers++;
      console.error("[cron] purge failed for user", user.id, error);
    }
  }

  const cutoff = new Date(now);
  report.throttle = (await db.throttleWindow.deleteMany({ where: { expiresAt: { lt: cutoff } } })).count;
  report.verifications = (await db.verification.deleteMany({ where: { expiresAt: { lt: cutoff } } })).count;
  report.grants = (
    await db.passwordResetGrant.deleteMany({
      where: { OR: [{ expiresAt: { lt: cutoff } }, { usedAt: { lt: new Date(now - DAY_MS) } }] },
    })
  ).count;

  return Response.json({ ok: true, ...report });
}
