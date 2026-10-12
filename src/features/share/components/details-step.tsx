"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent, type ReactNode } from "react";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import { SHARE_KINDS, type ShareKind } from "../kinds";
import { DETAIL_FIELDS, validateDetails, type DetailsErrors, type DetailsValues, type FieldDef } from "../schemas";
import { FileDrop } from "./file-drop";

type DetailsStepProps = {
  kind: ShareKind;
  values: DetailsValues;
  file: File | null;
  onChange: (patch: DetailsValues) => void;
  onFile: (file: File | null) => void;
  onChangeKind: () => void;
  onBack: () => void;
  onNext: () => void;
};

/**
 * Step 2 of "إضافة شهادة" — المادة والتفاصيل. A bar with the chosen kind and
 * "تغيير النوع", the title and subtitle, then the fields of that kind (title,
 * approximate date and place for all; filmed-by / people-visible / context for
 * video, and so on; author / report type / summary / text for written), the
 * upload area, and "التالي" / "رجوع". Everything is checked at once on
 * "التالي" and the first problem is focused; a field's error clears as it's edited.
 */
export function DetailsStep({ kind, values, file, onChange, onFile, onChangeKind, onBack, onNext }: DetailsStepProps) {
  const t = useTranslations("share.details");
  const tShare = useTranslations("share");
  const [errors, setErrors] = useState<DetailsErrors>({});
  const chosen = SHARE_KINDS.find((option) => option.key === kind)!;
  const fields = DETAIL_FIELDS[kind];

  const clear = (field: string) => setErrors((current) => ({ ...current, [field]: undefined }));
  const edit = (name: string, value: string) => {
    onChange({ [name]: value });
    clear(name);
  };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateDetails(kind, values, file);
    setErrors(found);
    const order = [...fields.map((field) => field.name), "file"];
    const first = order.find((name) => found[name]);
    if (first) {
      event.currentTarget.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    onNext();
  }

  const message = (name: string) => (errors[name] ? t(`errors.${errors[name] as "required"}`) : undefined);

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3 rounded-lg border border-role-badge-border bg-segment-active px-4 py-3">
        <span className="flex items-center gap-3 text-xs-1">
          <span className={`flex size-9 items-center justify-center rounded-md bg-primary`}>
            <Image src={chosen.icon} alt="" width={18} height={18} className="brightness-0 invert" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-xs-2 text-subtle-foreground">{t("chosen")}</span>
            <span className="font-bold text-foreground">{t(`kinds.${kind}`)}</span>
          </span>
        </span>
        <button
          type="button"
          onClick={onChangeKind}
          className="rounded-sm text-xs-2 font-bold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t("change")}
        </button>
      </div>

      <header className="flex flex-col gap-1">
        <h2 className="text-display-xl leading-[38px] font-bold text-strong-foreground">{t(`title.${kind}`)}</h2>
        <p className="text-xs-1 leading-5 text-description">{t(`subtitle.${kind}`)}</p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <FormField
            key={field.name}
            id={`share-${field.name}`}
            label={t(`f.${field.name}.label` as "f.title.label")}
            error={message(field.name)}
            className={field.half ? undefined : "sm:col-span-2"}
          >
            {(props) => (
              <Control
                field={field}
                props={props}
                value={values[field.name] ?? ""}
                onChange={(value) => edit(field.name, value)}
                placeholder={
                  field.name === "date" ? undefined : t(`f.${field.name}.placeholder` as "f.title.placeholder")
                }
                optionLabel={(option) => t(`options.${field.name}.${option}` as "options.language.ar")}
              />
            )}
          </FormField>
        ))}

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
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
        <Button type="submit" className="h-12 w-40">
          {tShare("next")}
          <Icon name="arrow-left" className="ltr:-scale-x-100 rtl:scale-x-100" />
        </Button>
        <button
          type="button"
          onClick={onBack}
          className="rounded-sm text-xs-1 font-bold text-subtle-foreground outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {tShare("back")}
        </button>
      </div>
    </form>
  );
}

type ControlProps = {
  field: FieldDef;
  props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string };
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  optionLabel: (option: string) => string;
};

/** The control for one field: input, date input, select or textarea. */
function Control({ field, props, value, onChange, placeholder, optionLabel }: ControlProps) {
  if (field.type === "select") {
    return (
      <Select value={value || undefined} onValueChange={onChange}>
        <SelectTrigger {...props} data-field={field.name} className="border-input shadow-input">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {field.options?.map((option) => (
            <SelectItem key={option} value={option}>
              {optionLabel(option)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }
  if (field.type === "textarea") {
    return (
      <Textarea
        {...props}
        data-field={field.name}
        value={value}
        maxLength={field.max}
        placeholder={placeholder}
        className={cn(field.tall && "min-h-56")}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  const isDate = field.name === "date";
  return (
    <Input
      {...props}
      data-field={field.name}
      size="sm"
      type={isDate ? "date" : "text"}
      dir={isDate ? "ltr" : undefined}
      max={isDate ? new Date().toISOString().slice(0, 10) : undefined}
      maxLength={isDate ? undefined : field.max}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  );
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
    <div className={cn("flex flex-col gap-2", className)}>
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
