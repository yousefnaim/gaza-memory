import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getTranslations } from "next-intl/server";
import { Resend } from "resend";

import { siteConfig } from "@/config/site";
import { emailTransport, serverEnv } from "@/lib/env";
import { hasLocale } from "next-intl";
import { localeDirection, routing, type Locale } from "@/i18n/routing";

export type OtpPurpose = "email-verification" | "forget-password";

type Mail = { to: string; subject: string; html: string; text: string; meta?: Record<string, string> };

export function toLocale(value: string | null | undefined): Locale {
  return value && hasLocale(routing.locales, value) ? value : routing.defaultLocale;
}

async function deliver(mail: Mail) {
  const transport = emailTransport();

  if (transport === "resend") {
    const env = serverEnv();
    const resend = new Resend(env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: env.EMAIL_FROM ?? "Gaza Memory <onboarding@resend.dev>",
      to: mail.to,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    if (error) console.error("[email] resend failed:", error.name, error.message);
    return;
  }

  if (transport === "file") {
    // E2E tests read the latest mail per recipient from here.
    const dir = path.join(process.cwd(), ".test-mailbox");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, `${mail.to}.json`), JSON.stringify(mail, null, 2));
    return;
  }

  if (process.env.NODE_ENV === "production") {
    console.error("[email] no email transport configured (set RESEND_API_KEY); mail to %s dropped", mail.to);
    return;
  }
  console.info(`\n[email] to ${mail.to} — ${mail.subject}\n${mail.text}\n`);
}

function layout(locale: Locale, body: string) {
  const dir = localeDirection[locale];
  return `<!doctype html><html lang="${locale}" dir="${dir}"><body style="margin:0;background:#f5f5f5;font-family:'Noto Sans Arabic','Noto Sans',Tahoma,Arial,sans-serif;color:#1a1a1a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border-radius:16px;padding:32px;text-align:${dir === "rtl" ? "right" : "left"}" cellpadding="0" cellspacing="0"><tr><td>
${body}
</td></tr></table></td></tr></table></body></html>`;
}

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}

export async function sendOtpEmail({
  to,
  otp,
  purpose,
  locale,
}: {
  to: string;
  otp: string;
  purpose: OtpPurpose;
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "email" });
  const key = purpose === "email-verification" ? "verify" : "reset";
  const subject = t(`${key}.subject`);
  const intro = t(`${key}.intro`);
  const expires = t("otpExpires", { minutes: 10 });
  const ignore = t("ignore");

  const html = layout(
    locale,
    `<p style="margin:0 0 8px;font-size:20px;font-weight:700;color:#1b5e35">${escapeHtml(t("brand"))}</p>
<p style="margin:0 0 24px;font-size:16px;line-height:24px">${escapeHtml(intro)}</p>
<p dir="ltr" style="margin:0 0 24px;font-size:32px;letter-spacing:8px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums">${otp}</p>
<p style="margin:0 0 8px;font-size:13px;color:#686868">${escapeHtml(expires)}</p>
<p style="margin:0;font-size:13px;color:#686868">${escapeHtml(ignore)}</p>`,
  );
  const text = `${t("brand")}\n\n${intro}\n\n${otp}\n\n${expires}\n${ignore}`;

  await deliver({ to, subject, html, text, meta: { purpose, otp } });
}

/**
 * Sent instead of an OTP when someone registers with an email that already has
 * an account — the sign-up screen behaves identically, so the form never
 * reveals which emails are registered.
 */
export async function sendAccountExistsEmail({ to, locale }: { to: string; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "email" });
  const loginUrl = `${siteConfig.url}/${locale}/login`;
  const resetUrl = `${siteConfig.url}/${locale}/forgot-password`;
  const html = layout(
    locale,
    `<p style="margin:0 0 8px;font-size:20px;font-weight:700;color:#1b5e35">${escapeHtml(t("brand"))}</p>
<p style="margin:0 0 16px;font-size:16px;line-height:24px">${escapeHtml(t("exists.intro"))}</p>
<p style="margin:0 0 8px"><a href="${loginUrl}" style="color:#1b5e35;font-weight:700">${escapeHtml(t("exists.login"))}</a></p>
<p style="margin:0 0 24px"><a href="${resetUrl}" style="color:#1b5e35;font-weight:700">${escapeHtml(t("exists.reset"))}</a></p>
<p style="margin:0;font-size:13px;color:#686868">${escapeHtml(t("ignore"))}</p>`,
  );
  const text = `${t("brand")}\n\n${t("exists.intro")}\n${t("exists.login")}: ${loginUrl}\n${t("exists.reset")}: ${resetUrl}\n\n${t("ignore")}`;
  await deliver({ to, subject: t("exists.subject"), html, text, meta: { purpose: "account-exists" } });
}
