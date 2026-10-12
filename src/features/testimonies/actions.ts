"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";

import { actionError, type ActionResult } from "@/lib/action-result";
import { db } from "@/lib/db";
import { viewerCan } from "@/lib/session";

import { toggleBookmarkSchema } from "./schemas";

/** Save or un-save a testimony for the signed-in viewer. */
export async function toggleBookmark(testimonyId: string): Promise<ActionResult<{ saved: boolean }>> {
  const t = await getTranslations("testimonies.errors");

  const parsed = toggleBookmarkSchema.safeParse({ testimonyId });
  if (!parsed.success) return actionError(t("invalid"));

  const { viewer, allowed } = await viewerCan("testimony:bookmark");
  if (!viewer || !allowed) return actionError(t("signIn"));

  const id = parsed.data.testimonyId;
  const testimony = await db.testimony.findFirst({ where: { id, status: "PUBLISHED" }, select: { id: true } });
  if (!testimony) return actionError(t("notFound"));

  const key = { userId_testimonyId: { userId: viewer.id, testimonyId: id } };
  const existing = await db.bookmark.findUnique({ where: key, select: { userId: true } });
  if (existing) await db.bookmark.delete({ where: key });
  else await db.bookmark.create({ data: { userId: viewer.id, testimonyId: id } });

  revalidatePath("/[locale]/testimonies", "page");
  return { ok: true, data: { saved: !existing } };
}
