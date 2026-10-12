"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ReactNode } from "react";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { SHARE_KINDS, type ShareKind } from "../kinds";
import { EMPTY_DETAILS, EMPTY_PRIVACY, type DetailsValues, type PrivacyValues } from "../schemas";
import { DetailsStep } from "./details-step";
import { PrivacyStep } from "./privacy-step";
import { Stepper, type ShareStep } from "./stepper";

type ShareWizardProps = {
  /** Kind picked on the way in (`?type=`), if any. */
  initialKind: ShareKind | null;
  initialStep: ShareStep;
  /** The "قبل أن تبدأ" card, rendered on the server. */
  aside: ReactNode;
  /** The "احفظ السياق" card of the details step. */
  detailsAside: ReactNode;
  /** The "قرارك أولاً" card of the privacy step. */
  privacyAside: ReactNode;
};

const DRAFT_KEY = "share-draft";
const PRIVACY_KEY = "share-privacy";

/**
 * Step 1 of "إضافة شهادة" — "ماذا تريد أن تشاركه؟": a 2×2 grid of radio
 * cards (photo, icon tile, title, blurb; the chosen one turns deep green) and
 * "التالي". The choice and the step live in the URL so a refresh or a link
 * from the home page keeps them. Later steps plug into the same step list.
 */
export function ShareWizard({ initialKind, initialStep, aside, detailsAside, privacyAside }: ShareWizardProps) {
  const t = useTranslations("share");
  const router = useRouter();
  const [kind, setKind] = useState<ShareKind | null>(initialKind);
  const [step, setStep] = useState<ShareStep>(initialStep);
  const [details, setDetails] = useState<DetailsValues>(EMPTY_DETAILS);
  const [privacy, setPrivacy] = useState<PrivacyValues>(EMPTY_PRIVACY);
  const [file, setFile] = useState<File | null>(null);

  // The draft survives a refresh within the tab (the file itself can't).
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY);
      const savedPrivacy = sessionStorage.getItem(PRIVACY_KEY);
      // Restoring the tab's draft after hydration (reading it earlier would differ from the server render).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setDetails({ ...EMPTY_DETAILS, ...(JSON.parse(saved) as DetailsValues) });
      if (savedPrivacy) setPrivacy({ ...EMPTY_PRIVACY, ...(JSON.parse(savedPrivacy) as Partial<PrivacyValues>) });
    } catch {
      /* storage unavailable: start empty */
    }
  }, []);

  function edit(patch: DetailsValues) {
    setDetails((current) => {
      const next = { ...current, ...patch };
      try {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  function go(next: ShareStep, nextKind: ShareKind | null = kind) {
    setStep(next);
    const query: Record<string, string> = {};
    if (nextKind) query.type = nextKind;
    if (next !== "type") query.step = next;
    router.replace({ pathname: "/share", query }, { scroll: false });
  }

  function editPrivacy(patch: Partial<PrivacyValues>) {
    setPrivacy((current) => {
      const next = { ...current, ...patch };
      try {
        sessionStorage.setItem(PRIVACY_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  return (
    <>
      <Stepper current={step} />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0 rounded-lg border border-card-border/70 bg-card p-5 shadow-card sm:p-8">
          {step === "type" ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (kind) go("details");
              }}
              className="flex flex-col gap-6"
            >
              <fieldset className="flex flex-col gap-6">
                <legend className="sr-only">{t("type.legend")}</legend>
                <header className="flex flex-col gap-1">
                  <h2 className="text-display-xl leading-[38px] font-bold text-strong-foreground">{t("type.title")}</h2>
                  <p className="text-xs-1 leading-5 text-description">{t("type.subtitle")}</p>
                </header>

                <div className="grid gap-5 sm:grid-cols-2">
                  {SHARE_KINDS.map((option) => (
                    <label
                      key={option.key}
                      className={cn(
                        "group relative flex cursor-pointer flex-col overflow-hidden rounded-lg border-2 bg-card text-center transition-colors",
                        "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                        kind === option.key
                          ? "border-primary-hover bg-primary text-primary-foreground"
                          : "border-muted hover:border-primary",
                      )}
                    >
                      <input
                        type="radio"
                        name="type"
                        value={option.key}
                        checked={kind === option.key}
                        onChange={() => setKind(option.key)}
                        className="sr-only"
                      />
                      <span className="relative block h-36 w-full">
                        <Image
                          src={option.image}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw"
                          className="object-cover"
                        />
                        <span
                          className={cn(
                            "absolute start-3 top-3 flex size-9 items-center justify-center rounded-md",
                            kind === option.key ? "bg-primary-foreground" : option.tile,
                          )}
                        >
                          <Image src={option.icon} alt="" width={20} height={20} />
                        </span>
                        {kind === option.key && (
                          <span className="absolute end-3 top-3 flex size-6 items-center justify-center rounded-full bg-primary-foreground text-primary">
                            <svg viewBox="0 0 12 9" width="11" height="8" fill="none" aria-hidden>
                              <path
                                d="M1 4.5 4.2 7.5 11 1"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        )}
                      </span>
                      <span className="flex flex-col items-start gap-1 p-4 text-start">
                        <span className="text-base font-bold">{t(`type.options.${option.key}.title`)}</span>
                        <span
                          className={cn(
                            "text-xs-1 leading-[19.5px]",
                            kind === option.key ? "text-primary-foreground/90" : "text-subtle-foreground",
                          )}
                        >
                          {t(`type.options.${option.key}.description`)}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
                <Button type="submit" disabled={!kind} className="h-12 w-40">
                  {t("next")}
                  <Icon name="arrow-left" className="ltr:-scale-x-100 rtl:scale-x-100" />
                </Button>
                <p className="text-xs-2 text-hint">{t("note")}</p>
              </div>
            </form>
          ) : step === "details" && kind ? (
            <DetailsStep
              kind={kind}
              values={details}
              file={file}
              onChange={edit}
              onFile={setFile}
              onChangeKind={() => go("type")}
              onBack={() => go("type")}
              onNext={() => go("privacy")}
            />
          ) : step === "privacy" && kind ? (
            <PrivacyStep
              values={privacy}
              onChange={editPrivacy}
              onBack={() => go("details")}
              onNext={() => go("review")}
            />
          ) : (
            <div className="flex flex-col items-start gap-4 py-8">
              <h2 className="text-display-xl font-bold text-strong-foreground">{t("later.title")}</h2>
              <p className="text-xs-1 text-description">{t("later.body")}</p>
              <Button type="button" variant="secondary" onClick={() => go("privacy")} className="h-12 w-40">
                {t("back")}
              </Button>
            </div>
          )}
        </div>
        {step === "details" ? detailsAside : step === "privacy" ? privacyAside : aside}
      </div>
    </>
  );
}
