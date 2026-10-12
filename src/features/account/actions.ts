"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";

import { actionError, type ActionResult } from "@/lib/action-result";
import { db } from "@/lib/db";
import { getViewer } from "@/lib/session";
import { isActive, type Actor } from "@/lib/permissions";

import { privacySwitchSchema, profileSchema, type ProfileInput } from "./schemas";

/** The viewer when they are a verified, active account; null otherwise. */
async function activeViewer() {
  const viewer = await getViewer();
  if (!viewer) return null;
  const actor: Actor = {
    role: viewer.role,
    emailVerified: viewer.emailVerified,
    disabledAt: viewer.disabledAt,
    journalistStatus: viewer.journalistStatus,
  };
  return isActive(actor) ? viewer : null;
}

/** Save the editable profile fields (name, phone, location, bio). The email isn't editable here. */
export async function updateProfile(input: ProfileInput): Promise<ActionResult> {
  const t = await getTranslations("account.profile");
  const viewer = await activeViewer();
  if (!viewer) return actionError(t("errors.signIn"));

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0]);
      (fieldErrors[field] ??= []).push(t(`errors.${issue.message as "nameRequired"}`));
    }
    return actionError(t("errors.generic"), fieldErrors);
  }

  await db.user.update({ where: { id: viewer.id }, data: parsed.data });
  revalidatePath("/[locale]/account", "layout");
  return { ok: true, message: t("saved") };
}

/** Flip one of the privacy switches. */
export async function updatePrivacySwitch(key: string, value: boolean): Promise<ActionResult> {
  const t = await getTranslations("account.privacyPage");
  const viewer = await activeViewer();
  if (!viewer) return actionError(t("failed"));

  const parsed = privacySwitchSchema.safeParse({ key, value });
  if (!parsed.success) return actionError(t("failed"));

  await db.user.update({ where: { id: viewer.id }, data: { [parsed.data.key]: parsed.data.value } });
  revalidatePath("/[locale]/account/privacy", "page");
  return { ok: true, message: t("saved") };
}

/** Ask for the account to be deleted. Only records the request: an admin carries it out. */
export async function requestAccountDeletion(): Promise<ActionResult> {
  const t = await getTranslations("account.privacyPage.delete");
  const viewer = await activeViewer();
  if (!viewer) return actionError(t("pending"));

  await db.user.update({ where: { id: viewer.id }, data: { deletionRequestedAt: new Date() } });
  revalidatePath("/[locale]/account/privacy", "page");
  return { ok: true, message: t("sent") };
}
