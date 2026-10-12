import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";

import type { VideoSource } from "../video";
import { SourceActions } from "./source-actions";

type SourceCardProps = {
  source: VideoSource;
  testimonyId: string;
  title: string;
  signedIn: boolean;
  saved: boolean;
};

/**
 * "المصدر وهوية الموثق" (Figma "Witness & Reporter Profile Card", node
 * 252:8710): header with the role tag, the person with a 46px initial disc,
 * their verified identity, a list of facts, then save and share.
 */
export function SourceCard({ source, testimonyId, title, signedIn, saved }: SourceCardProps) {
  const t = useTranslations("testimonies.source");
  const format = useFormatter();

  const when = (iso: string) => {
    const date = new Date(iso);
    const zone = { timeZone: "Asia/Gaza", numberingSystem: "latn" } as const;
    return `${format.dateTime(date, { day: "numeric", month: "long", year: "numeric", ...zone })} - ${format.dateTime(date, { hour: "2-digit", minute: "2-digit", hour12: true, ...zone })}`;
  };

  const facts = [
    { label: t("method"), value: t(`methods.${source.method}`) },
    { label: t("recorded"), value: when(source.recordedAt) },
    { label: t("archived"), value: when(source.archivedAt) },
    { label: t("reference"), value: source.reference, reference: true },
  ];

  return (
    <aside
      aria-labelledby="source-title"
      className="flex flex-col gap-5 rounded-lg border border-card-border/70 bg-card p-[25px] shadow-xs"
    >
      <div className="flex items-center justify-between border-b border-panel-divider pb-[13px]">
        <h2 id="source-title" className="flex items-center gap-2 text-xs-1 leading-[19.5px] font-bold text-foreground">
          <Image src="/testimonies/video/source-source.svg" alt="" width={17} height={17} />
          {t("title")}
        </h2>
        <span className="rounded-[4px] border border-role-badge-border bg-success-subtle px-[9px] py-[3px] text-[12px] leading-4 text-success">
          {t("role")}
        </span>
      </div>

      <div className="flex items-center gap-3.5">
        <span
          aria-hidden
          className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-solid-action text-base font-bold text-primary-foreground"
        >
          {[...source.name][0]}
        </span>
        <div className="flex min-w-0 flex-col">
          <p className="text-base leading-6 font-bold text-source-name">{source.name}</p>
          <p className="text-xs-1 leading-[19.5px] text-source-role">{source.description}</p>
          <p className="flex items-center gap-1.5 pt-1 text-xs-1 leading-[19.5px] font-semibold text-primary">
            <Image src="/testimonies/video/source-verified.svg" alt="" width={13} height={12} />
            {t("verifiedIdentity")}
          </p>
        </div>
      </div>

      <dl className="flex flex-col gap-3 border-t border-panel-divider pt-[17px]">
        {facts.map((fact) => (
          <div key={fact.label} className="flex items-center justify-between gap-3 text-xs-1 leading-[19.5px]">
            <dt className="text-muted-foreground">{fact.label}</dt>
            <dd
              className={`font-bold ${fact.reference ? "text-reference tabular" : "text-strong-ink"}`}
              dir={fact.reference ? "ltr" : undefined}
            >
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>

      <SourceActions testimonyId={testimonyId} title={title} signedIn={signedIn} saved={saved} />
    </aside>
  );
}
