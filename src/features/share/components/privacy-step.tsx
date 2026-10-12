"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import type { PrivacyValues } from "../schemas";

const IDENTITIES = ["anonymous", "named"] as const;
const CONSENTS = ["archive", "contact", "publish"] as const;

type PrivacyStepProps = {
  values: PrivacyValues;
  onChange: (patch: Partial<PrivacyValues>) => void;
  onBack: () => void;
  onNext: () => void;
};

/**
 * Step 3 of "إضافة شهادة" — الخصوصية والموافقة: the title with its highlighted
 * first word, how the identity is handled (two radio cards), three consent
 * switches, the declaration notice with the privacy-policy link, and
 * "التالي" / "السابق". The identity choice is required; the switches aren't.
 */
export function PrivacyStep({ values, onChange, onBack, onNext }: PrivacyStepProps) {
  const t = useTranslations("share.privacy");
  const [showError, setShowError] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.identity) {
      setShowError(true);
      event.currentTarget.querySelector<HTMLElement>("[data-field=identity]")?.focus();
      return;
    }
    onNext();
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-display-xl leading-[38px] font-bold text-strong-foreground">
          <mark className="rounded-xs bg-tag-subtle px-1 text-strong-foreground">{t("highlight")}</mark>{" "}
          {t("titleRest")}
        </h2>
        <p className="text-xs-1 leading-5 text-description">{t("subtitle")}</p>
      </header>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 flex items-center gap-2 text-xs-1 leading-[19.5px] font-bold text-foreground">
          <Icon name="profile" size={16} />
          {t("identity.legend")}
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {IDENTITIES.map((identity, index) => {
            const checked = values.identity === identity;
            return (
              <label
                key={identity}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg border-2 p-4 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                  checked ? "border-primary bg-segment-active" : "border-muted bg-card hover:border-primary",
                  showError && !values.identity && "border-destructive",
                )}
              >
                <input
                  type="radio"
                  name="identity"
                  value={identity}
                  checked={checked}
                  data-field={index === 0 ? "identity" : undefined}
                  onChange={() => {
                    onChange({ identity });
                    setShowError(false);
                  }}
                  className="sr-only"
                />
                <span
                  aria-hidden
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                    checked ? "border-primary bg-primary text-primary-foreground" : "border-control-border",
                  )}
                >
                  {checked && (
                    <svg viewBox="0 0 12 9" width="10" height="7" fill="none">
                      <path
                        d="M1 4.5 4.2 7.5 11 1"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-xs-1 leading-[19.5px] font-bold text-foreground">
                    {t(`identity.${identity}.title`)}
                  </span>
                  <span className="text-xs-2 leading-[15px] text-subtle-foreground">
                    {t(`identity.${identity}.description`)}
                  </span>
                </span>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-tag-subtle text-primary">
                  <Icon name={identity === "anonymous" ? "lock" : "profile"} size={18} />
                </span>
              </label>
            );
          })}
        </div>
        {showError && !values.identity && (
          <p role="alert" className="text-xs-1 text-destructive">
            {t("errors.identity")}
          </p>
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-1 border-t border-hairline pt-5">
        <legend className="mb-2 flex items-center gap-2 text-xs-1 leading-[19.5px] font-bold text-foreground">
          <Icon name="tick-square" size={16} />
          {t("consents.legend")}
        </legend>
        {CONSENTS.map((consent) => (
          <div key={consent} className="flex items-center justify-between gap-4 py-3">
            <label htmlFor={`consent-${consent}`} className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5">
              <span className="text-xs-1 leading-[19.5px] font-bold text-foreground">
                {t(`consents.${consent}.title`)}
              </span>
              <span className="text-xs-2 leading-[15px] text-subtle-foreground">
                {t(`consents.${consent}.description`)}
              </span>
            </label>
            <Switch
              id={`consent-${consent}`}
              checked={values[consent]}
              onCheckedChange={(checked) => onChange({ [consent]: checked })}
            />
          </div>
        ))}
      </fieldset>

      <div className="flex items-start gap-3 rounded-lg border border-segment-active-border bg-segment-active p-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-tag-subtle text-primary">
          <Icon name="shield-done" size={18} />
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-xs-1 leading-[19.5px] font-bold text-primary">{t("notice.title")}</p>
          <p className="text-xs-2 leading-[15px] text-muted-foreground">{t("notice.body")}</p>
          <Link href="/privacy" className="w-fit text-xs-2 font-bold text-primary underline-offset-4 hover:underline">
            {t("notice.link")}
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
        <Button type="submit" className="h-12 w-40">
          {t("next")}
          <Icon name="arrow-left" className="ltr:-scale-x-100 rtl:scale-x-100" />
        </Button>
        <button
          type="button"
          onClick={onBack}
          className="rounded-sm text-xs-1 font-bold text-subtle-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t("previous")}
        </button>
      </div>
    </form>
  );
}
