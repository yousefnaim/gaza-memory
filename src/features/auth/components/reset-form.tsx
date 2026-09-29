"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { useFormAction } from "@/hooks/use-form-action";

import { resetPasswordAction } from "../actions";
import { AuthField, describedBy, FooterLink, mobileInput } from "./parts";

/**
 * New-password screen (not in Figma — built from the same parts as
 * "نسيت كلمة المرور": 462px fields, 95px gap, 485px actions).
 */
export function ResetForm() {
  const t = useTranslations("auth");
  const { formProps, pending, errorFor } = useFormAction(resetPasswordAction);
  const passwordError = errorFor("password");
  const confirmError = errorFor("confirmPassword");

  return (
    <div className="flex w-full flex-col items-center gap-16 sm:gap-[95px]">
      <form id="reset-form" {...formProps} noValidate className="flex w-full flex-col gap-4 sm:max-w-[462px]">
        <AuthField id="password" label={t("reset.password")} error={passwordError} hint={t("fields.passwordHint")}>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            required
            autoFocus
            placeholder={t("fields.passwordPlaceholder")}
            showLabel={t("fields.showPassword")}
            hideLabel={t("fields.hidePassword")}
            className={mobileInput}
            {...describedBy("password", passwordError, t("fields.passwordHint"))}
          />
        </AuthField>
        <AuthField id="confirmPassword" label={t("fields.confirmPassword")} error={confirmError}>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            required
            placeholder={t("fields.passwordPlaceholder")}
            showLabel={t("fields.showPassword")}
            hideLabel={t("fields.hidePassword")}
            className={mobileInput}
            {...describedBy("confirmPassword", confirmError)}
          />
        </AuthField>
      </form>
      <div className="flex w-full flex-col items-center gap-6 sm:max-w-[485px]">
        <Button type="submit" form="reset-form" loading={pending} className="w-full">
          {t("reset.submit")}
        </Button>
        <FooterLink linkText={t("backToLogin")} href="/login" />
      </div>
    </div>
  );
}
