"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormAction } from "@/hooks/use-form-action";

import { forgotPasswordAction } from "../actions";
import { AuthField, describedBy, FooterLink, mobileInput } from "./parts";

/** Figma "نسيت كلمة المرور" (desktop 99:9551, mobile 46:5542). */
export function ForgotForm() {
  const t = useTranslations("auth");
  const { formProps, pending, errorFor } = useFormAction(forgotPasswordAction);
  const emailError = errorFor("email");

  return (
    <div className="flex w-full flex-col items-center gap-16 sm:gap-[95px]">
      <form id="forgot-form" {...formProps} noValidate className="flex w-full flex-col sm:max-w-[462px]">
        <AuthField id="email" label={t("fields.email")} error={emailError}>
          <Input
            id="email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            inputMode="email"
            required
            autoFocus
            placeholder={t("fields.emailPlaceholder")}
            startIcon="message"
            className={mobileInput}
            inputClassName="text-start rtl:text-end"
            {...describedBy("email", emailError)}
          />
        </AuthField>
      </form>
      <div className="flex w-full flex-col items-center gap-6 sm:max-w-[485px]">
        <Button type="submit" form="forgot-form" loading={pending} className="w-full">
          {t("next")}
        </Button>
        <FooterLink linkText={t("backToLogin")} href="/login" />
      </div>
    </div>
  );
}
