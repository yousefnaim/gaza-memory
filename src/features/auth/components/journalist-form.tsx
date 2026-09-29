"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { FileUpload } from "@/components/shared/file-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFormAction } from "@/hooks/use-form-action";
import { CREDENTIAL_MAX_BYTES } from "@/lib/file-checks";

import {
  beginCredentialUploadAction,
  onboardingJournalistAction,
  registerJournalistAction,
  resubmitApplicationAction,
} from "../actions";
import { AuthField, compactInput, describedBy, FooterLink, TermsCheckbox } from "./parts";

const AFFILIATIONS = ["INSTITUTION", "FREELANCE"] as const;
const SPECIALTIES = ["FIELD_REPORTER", "DOCUMENTATION_RESEARCHER"] as const;
const ACCEPT = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";

type Mode = "register" | "onboarding" | "resubmit";

type JournalistFormProps = {
  mode: Mode;
  next?: string;
  defaults?: {
    name?: string;
    phone?: string;
    affiliation?: (typeof AFFILIATIONS)[number];
    specialty?: (typeof SPECIALTIES)[number];
  };
  onDone?: () => void;
};

const actions = {
  register: registerJournalistAction,
  onboarding: onboardingJournalistAction,
  resubmit: resubmitApplicationAction,
};

/**
 * Figma "حساب صحفي" (desktop 99:10028, mobile 73:1336): two 350px columns
 * (name / phone / specialty and email / outlet / password), full-width
 * credential upload, terms, 485px submit. One column on phones.
 * Onboarding (Google) drops email + password; resubmit also drops terms and
 * makes the file optional.
 */
export function JournalistForm({ mode, next, defaults, onDone }: JournalistFormProps) {
  const t = useTranslations("auth");
  const tErrors = useTranslations("auth.errors");
  const { formProps, pending, errorFor } = useFormAction(actions[mode], {
    onSuccess: onDone,
  });

  const [uploading, setUploading] = useState(false);
  const withAccount = mode === "register";
  const e = {
    name: errorFor("name"),
    email: errorFor("email"),
    phone: errorFor("phone"),
    affiliation: errorFor("affiliation"),
    specialty: errorFor("specialty"),
    password: errorFor("password"),
    uploadId: errorFor("uploadId"),
  };

  const submitLabel =
    mode === "register"
      ? t("register.submit")
      : mode === "onboarding"
        ? t("onboarding.submit")
        : t("application.resubmit");

  return (
    <div className="flex w-full flex-col items-center gap-10 sm:gap-[95px]">
      <form id="journalist-form" {...formProps} noValidate className="flex w-full flex-col gap-4">
        {next && <input type="hidden" name="next" value={next} />}

        <div className="grid w-full grid-cols-1 gap-x-[15px] gap-y-4 sm:grid-cols-2">
          <AuthField id="name" label={t("fields.name")} error={e.name} size="sm">
            <Input
              id="name"
              name="name"
              autoComplete="name"
              required
              maxLength={80}
              defaultValue={defaults?.name}
              placeholder={t("fields.namePlaceholder")}
              startIcon="2-user"
              className={compactInput}
              {...describedBy("name", e.name)}
            />
          </AuthField>

          {withAccount && (
            <AuthField id="email" label={t("fields.email")} error={e.email} size="sm">
              <Input
                id="email"
                name="email"
                type="email"
                dir="ltr"
                autoComplete="email"
                inputMode="email"
                required
                placeholder={t("fields.emailPlaceholder")}
                startIcon="message"
                className={compactInput}
                inputClassName="text-start rtl:text-end"
                {...describedBy("email", e.email)}
              />
            </AuthField>
          )}

          <AuthField id="phone" label={t("fields.phone")} error={e.phone} size="sm">
            <Input
              id="phone"
              name="phone"
              type="tel"
              dir="ltr"
              autoComplete="tel"
              inputMode="tel"
              required
              defaultValue={defaults?.phone}
              placeholder={t("fields.phonePlaceholder")}
              startIcon="call"
              className={compactInput}
              inputClassName="tabular text-start rtl:text-end"
              {...describedBy("phone", e.phone)}
            />
          </AuthField>

          <ChoiceSelect
            id="affiliation"
            label={t("fields.affiliation")}
            placeholder={t("fields.choose")}
            error={e.affiliation}
            defaultValue={defaults?.affiliation}
            options={AFFILIATIONS.map((value) => ({ value, label: t(`options.${value}`) }))}
          />

          <ChoiceSelect
            id="specialty"
            label={t("fields.specialty")}
            placeholder={t("fields.choose")}
            error={e.specialty}
            defaultValue={defaults?.specialty}
            options={SPECIALTIES.map((value) => ({ value, label: t(`options.${value}`) }))}
          />

          {withAccount && (
            <AuthField
              id="password"
              label={t("fields.password")}
              error={e.password}
              hint={t("fields.passwordHint")}
              size="sm"
            >
              <PasswordInput
                id="password"
                name="password"
                autoComplete="new-password"
                required
                placeholder={t("fields.passwordPlaceholder")}
                showLabel={t("fields.showPassword")}
                hideLabel={t("fields.hidePassword")}
                className={compactInput}
                {...describedBy("password", e.password, t("fields.passwordHint"))}
              />
            </AuthField>
          )}
        </div>

        <AuthField
          id="credential"
          label={t("fields.credential")}
          error={e.uploadId}
          hint={mode === "resubmit" ? t("application.keepFile") : undefined}
          size="sm"
          className="gap-2.5 sm:pe-[13px]"
        >
          <FileUpload
            onBusyChange={setUploading}
            id="credential"
            name="uploadId"
            accept={ACCEPT}
            maxBytes={CREDENTIAL_MAX_BYTES}
            reserve={beginCredentialUploadAction}
            invalid={!!e.uploadId}
            labels={{
              attach: t("upload.attach"),
              hint: t("upload.hint"),
              uploading: (percent) => t("upload.uploading", { percent }),
              replace: t("upload.replace"),
              remove: t("upload.remove"),
              tooLarge: tErrors("credentialTooLarge"),
              failed: tErrors("uploadFailed"),
            }}
          />
        </AuthField>

        {mode !== "resubmit" && <TermsCheckbox error={errorFor("terms")} />}
      </form>

      <div className="flex w-full flex-col items-center gap-6 sm:max-w-[485px]">
        <Button type="submit" form="journalist-form" loading={pending} disabled={uploading} className="w-full">
          {submitLabel}
        </Button>
        {mode === "register" && (
          <FooterLink
            text={t("register.haveAccount")}
            linkText={t("register.signIn")}
            href={next ? { pathname: "/login", query: { next } } : "/login"}
          />
        )}
      </div>
    </div>
  );
}

type ChoiceSelectProps = {
  id: string;
  label: string;
  placeholder: string;
  error?: string;
  defaultValue?: string;
  options: { value: string; label: string }[];
};

/** Figma "Textfiled" dropdown (node 99:10123) + "droplist" (55:7994): 44px, radius 12, shadow, 52px rows. */
function ChoiceSelect({ id, label, placeholder, error, defaultValue, options }: ChoiceSelectProps) {
  const [value, setValue] = useState(defaultValue ?? "");
  // Render the label ourselves: Radix only resolves a default value's text after the list has mounted.
  const selected = options.find((option) => option.value === value)?.label;

  return (
    <AuthField id={id} label={label} error={error} size="sm">
      <Select name={id} value={value} onValueChange={setValue} required>
        <SelectTrigger id={id} {...describedBy(id, error)}>
          <SelectValue placeholder={placeholder}>{selected}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="h-[52px] border-divider-subtle font-medium text-muted-foreground"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </AuthField>
  );
}
