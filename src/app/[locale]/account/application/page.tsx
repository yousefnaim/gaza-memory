import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import { AppHeader } from "@/features/auth/components/app-header";
import { ApplicationResubmit } from "@/features/auth/components/application-resubmit";
import { authMetadata } from "@/features/auth/metadata";
import { getApplication } from "@/features/auth/queries";
import { notFound } from "next/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { requireRole } from "@/lib/session";

export function generateMetadata({ params }: PageProps<"/[locale]/account/application">) {
  return authMetadata(params, "application");
}

const statusStyles = {
  PENDING: "bg-warning/20 text-warning-foreground",
  APPROVED: "bg-success/15 text-success",
  REJECTED: "bg-destructive/10 text-destructive",
} as const;

/** The journalist's own application: status, review note, and resubmission after a rejection. */
export default async function ApplicationPage({ params }: PageProps<"/[locale]/account/application">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const viewer = await requireRole("JOURNALIST", "/account/application");
  const application = await getApplication(viewer.id);
  if (!application) notFound();

  const t = await getTranslations("auth");
  const format = await getFormatter();
  const note = { PENDING: "pendingNote", APPROVED: "approvedNote", REJECTED: "rejectedNote" } as const;

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <main className="mx-auto flex w-full max-w-[783px] flex-1 flex-col gap-6 px-4 py-10 sm:px-6">
        <h1 className="text-display-xl font-bold text-heading sm:text-display-3xl">{t("application.title")}</h1>

        <section className="flex flex-col gap-4 rounded-2xl border border-muted bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-base font-bold">{t("application.status")}</span>
            <span className={cn("rounded-sm px-3 py-1 text-xs-1 font-semibold", statusStyles[application.status])}>
              {t(`application.${application.status}`)}
            </span>
          </div>
          <p className="text-xs-1 text-description sm:text-base">{t(`application.${note[application.status]}`)}</p>
          {application.status === "REJECTED" && application.rejectionReason && (
            <div className="rounded-md bg-destructive/5 p-4">
              <p className="text-xs-1 font-bold text-destructive">{t("application.reason")}</p>
              <p className="mt-1 text-base whitespace-pre-line" dir="auto">
                {application.rejectionReason}
              </p>
            </div>
          )}
          <dl className="grid gap-3 text-xs-1 sm:grid-cols-2 sm:text-base">
            <div>
              <dt className="text-description">{t("fields.name")}</dt>
              <dd className="font-medium" dir="auto">
                {application.displayName}
              </dd>
            </div>
            <div>
              <dt className="text-description">{t("fields.phone")}</dt>
              <dd className="font-medium tabular" dir="ltr">
                {application.phone}
              </dd>
            </div>
            <div>
              <dt className="text-description">{t("fields.affiliation")}</dt>
              <dd className="font-medium">{t(`options.${application.affiliation}`)}</dd>
            </div>
            <div>
              <dt className="text-description">{t("fields.specialty")}</dt>
              <dd className="font-medium">{t(`options.${application.specialty}`)}</dd>
            </div>
            <div>
              <dt className="text-description">{t("application.submittedAt")}</dt>
              <dd className="font-medium">{format.dateTime(application.submittedAt, { dateStyle: "long" })}</dd>
            </div>
            <div>
              <dt className="text-description">{t("application.credential")}</dt>
              <dd className="flex items-center gap-2 font-medium">
                <span className="truncate" dir="auto">
                  {application.credentialUpload.displayName}
                </span>
                <a
                  href={`/api/credentials/${application.credentialUpload.id}`}
                  className="shrink-0 text-primary underline-offset-4 hover:underline"
                >
                  {t("application.download")}
                </a>
              </dd>
            </div>
          </dl>
        </section>

        {application.status === "REJECTED" && (
          <section className="rounded-2xl border border-muted bg-card p-6">
            <ApplicationResubmit
              defaults={{
                name: application.displayName,
                phone: application.phone,
                affiliation: application.affiliation,
                specialty: application.specialty,
              }}
            />
          </section>
        )}
      </main>
    </div>
  );
}
