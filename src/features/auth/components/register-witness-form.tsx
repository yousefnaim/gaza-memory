"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useFormAction } from "@/hooks/use-form-action";

import { registerWitnessAction } from "../actions";
import { AuthField, describedBy, FooterLink, mobileInput, TermsCheckbox } from "./parts";

/** Figma "إنشاء حساب" (desktop 99:9235, mobile 44:5339). */
export function RegisterWitnessForm({ next }: { next?: string }) {
  const t = useTranslations("auth");
  const { formProps, pending, errorFor } = useFormAction(registerWitnessAction);
  const nameError = errorFor("name");
  const emailError = errorFor("email");
  const passwordError = errorFor("password");

  return (
    <div className="flex w-full flex-col items-center gap-16 sm:gap-[95px]">
      <form id="register-form" {...formProps} noValidate className="flex w-full flex-col gap-4 sm:max-w-[462px]">
        {next && <input type="hidden" name="next" value={next} />}
        <AuthField id="name" label={t("fields.name")} error={nameError} hint={t("fields.nameHint")}>
          <Input
            id="name"
            name="name"
            autoComplete="nickname"
            required
            maxLength={80}
            placeholder={t("fields.namePlaceholder")}
            startIcon="2-user"
            className={mobileInput}
            {...describedBy("name", nameError, t("fields.nameHint"))}
          />
        </AuthField>
        <AuthField id="email" label={t("fields.email")} error={emailError}>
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
            className={mobileInput}
            inputClassName="text-start rtl:text-end"
            {...describedBy("email", emailError)}
          />
        </AuthField>
        <AuthField id="password" label={t("fields.password")} error={passwordError} hint={t("fields.passwordHint")}>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            required
            placeholder={t("fields.passwordPlaceholder")}
            showLabel={t("fields.showPassword")}
            hideLabel={t("fields.hidePassword")}
            className={mobileInput}
            {...describedBy("password", passwordError, t("fields.passwordHint"))}
          />
        </AuthField>
        <TermsCheckbox error={errorFor("terms")} className="px-[5px] sm:px-[6.5px]" />
      </form>

      <div className="flex w-full flex-col items-center gap-6 sm:max-w-[485px]">
        <Button type="submit" form="register-form" loading={pending} className="w-full">
          {t("register.submit")}
        </Button>
        <FooterLink
          text={t("register.haveAccount")}
          linkText={t("register.signIn")}
          href={next ? { pathname: "/login", query: { next } } : "/login"}
        />
      </div>
    </div>
  );
}
