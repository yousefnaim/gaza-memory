"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent, type ReactNode } from "react";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CITY_SLUGS } from "@/lib/governorates";
import { EVENT_TYPES } from "@/lib/taxonomy";

import { SHARE_KINDS, type ShareKind } from "../kinds";
import { validateDetails, type DetailsErrors, type DetailsValues } from "../schemas";
import { FileDrop } from "./file-drop";

type DetailsStepProps = {
  kind: ShareKind;
  values: DetailsValues;
  file: File | null;
  onChange: (patch: Partial<DetailsValues>) => void;
  onFile: (file: File | null) => void;
  onChangeKind: () => void;
  onBack: () => void;
  onNext: () => void;
};

/**
 * Step 2 of "إضافة شهادة" — the details: the chosen kind with "تغيير", a
 * title and subtitle, then title, date, governorate, event type and a short
 * description, the upload area (not for written testimonies), and
 * "التالي" / "رجوع". Everything is checked at once on "التالي" and the first
 * problem is focused; errors clear as the field is edited.
 */
export function DetailsStep({ kind, values, file, onChange, onFile, onChangeKind, onBack, onNext }: DetailsStepProps) {
  const t = useTranslations("share.details");
  const tEvents = useTranslations("testimonies.events");
  const tCities = useTranslations("map.cities");
  const [errors, setErrors] = useState<DetailsErrors>({});
  const chosen = SHARE_KINDS.find((option) => option.key === kind)!;

  const clear = (field: keyof DetailsErrors) => setErrors((current) => ({ ...current, [field]: undefined }));
  const edit = (patch: Partial<DetailsValues>) => {
    onChange(patch);
    for (const key of Object.keys(patch)) clear(key as keyof DetailsErrors);
  };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateDetails(kind, values, file);
    setErrors(found);
    const first = (["title", "date", "governorate", "event", "description", "file"] as const).find((f) => found[f]);
    if (first) {
      event.currentTarget.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    onNext();
  }

  const message = (field: keyof DetailsErrors) =>
    errors[field] ? t(`errors.${errors[field] as "titleRequired"}`) : undefined;

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-chip px-4 py-3">
        <span className="flex items-center gap-3 text-xs-1">
          <span className={`flex size-8 items-center justify-center rounded-md ${chosen.tile}`}>
            <Image src={chosen.icon} alt="" width={18} height={18} />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-xs-2 text-subtle-foreground">{t("chosen")}</span>
            <span className="font-bold text-foreground">{t(`kinds.${kind}`)}</span>
          </span>
        </span>
        <button
          type="button"
          onClick={onChangeKind}
          className="rounded-sm text-xs-1 font-bold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t("change")}
        </button>
      </div>

      <header className="flex flex-col gap-1">
        <h2 className="text-display-xl leading-[38px] font-bold text-strong-foreground">{t(`title.${kind}`)}</h2>
        <p className="text-xs-1 leading-5 text-description">{t("subtitle")}</p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="share-title" label={t("fields.title")} error={message("title")} className="sm:col-span-2">
          {(props) => (
            <Input
              {...props}
              data-field="title"
              size="sm"
              value={values.title}
              maxLength={120}
              placeholder={t("fields.titlePlaceholder")}
              onChange={(event) => edit({ title: event.target.value })}
            />
          )}
        </FormField>

        <FormField id="share-date" label={t("fields.date")} error={message("date")}>
          {(props) => (
            <Input
              {...props}
              data-field="date"
              size="sm"
              type="date"
              dir="ltr"
              value={values.date}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(event) => edit({ date: event.target.value })}
            />
          )}
        </FormField>

        <FormField id="share-governorate" label={t("fields.governorate")} error={message("governorate")}>
          {(props) => (
            <Select value={values.governorate || undefined} onValueChange={(value) => edit({ governorate: value })}>
              <SelectTrigger {...props} data-field="governorate" className="border-input shadow-input">
                <SelectValue placeholder={t("fields.governoratePlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {CITY_SLUGS.map((slug) => (
                  <SelectItem key={slug} value={slug}>
                    {tCities(slug)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>

        <FormField id="share-event" label={t("fields.event")} error={message("event")} className="sm:col-span-2">
          {(props) => (
            <Select value={values.event || undefined} onValueChange={(value) => edit({ event: value })}>
              <SelectTrigger {...props} data-field="event" className="border-input shadow-input">
                <SelectValue placeholder={t("fields.eventPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {EVENT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {tEvents(type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>

        <FormField
          id="share-description"
          label={t("fields.description")}
          error={message("description")}
          className="sm:col-span-2"
        >
          {(props) => (
            <Textarea
              {...props}
              data-field="description"
              value={values.description}
              maxLength={1000}
              placeholder={t("fields.descriptionPlaceholder")}
              onChange={(event) => edit({ description: event.target.value })}
            />
          )}
        </FormField>

        {kind !== "text" && (
          <div className="sm:col-span-2" data-field="file" tabIndex={-1}>
            <FileDrop
              kind={kind}
              file={file}
              error={errors.file}
              onFile={(next) => {
                onFile(next);
                clear("file");
              }}
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
        <Button type="submit" className="h-12 w-40">
          <TNext />
        </Button>
        <button
          type="button"
          onClick={onBack}
          className="rounded-sm text-xs-1 font-bold text-subtle-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <TBack />
        </button>
      </div>
    </form>
  );
}

function TNext() {
  const t = useTranslations("share");
  return (
    <>
      {t("next")}
      <Icon name="arrow-left" className="ltr:-scale-x-100 rtl:scale-x-100" />
    </>
  );
}

function TBack() {
  return useTranslations("share")("back");
}

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
};

/** Label above, control, message below — the control gets its id and error wiring. */
function FormField({ id, label, error, className, children }: FieldProps) {
  const errorId = useId();
  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <label htmlFor={id} className="text-xs-1 leading-[19.5px] font-bold text-foreground">
        {label}
      </label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": error ? errorId : undefined })}
      {error && (
        <p id={errorId} role="alert" className="text-xs-1 text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
