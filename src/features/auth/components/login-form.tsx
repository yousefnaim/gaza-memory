"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useFormAction } from "@/hooks/use-form-action";
import { Link } from "@/i18n/navigation";

import { signInAction, signInWithGoogleAction } from "../actions";
import { AuthDivider, AuthField, describedBy, FooterLink, GoogleButton, mobileInput } from "./parts";

type LoginFormProps = { next?: string; googleEnabled: boolean; googleError?: boolean };

/** Figma "تسجيل دخول" (desktop 73:2238, mobile 20:726). */
export function LoginForm({ next, googleEnabled, googleError }: LoginFormProps) {
  const t = useTranslations("auth");
  const { formProps, pending, errorFor } = useFormAction(signInAction);
  const emailError = errorFor("email");
  const passwordError = errorFor("password");

  return (
    <div className="flex w-full flex-col items-center gap-16 sm:gap-[95px]">
      <form id="login-form" {...formProps} noValidate className="flex w-full flex-col gap-4 sm:max-w-[462px]">
        {googleError && (
          <p role="alert" className="rounded-md bg-destructive/10 px-4 py-2 text-xs-1 text-destructive">
            {t("login.googleError")}
          </p>
        )}
        {next && <input type="hidden" name="next" value={next} />}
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
        <AuthField id="password" label={t("fields.password")} error={passwordError}>
          <PasswordInput
            id="password"
            name="password"
            required
            placeholder={t("fields.passwordPlaceholder")}
            showLabel={t("fields.showPassword")}
            hideLabel={t("fields.hidePassword")}
            className={mobileInput}
            {...describedBy("password", passwordError)}
          />
        </AuthField>
        <div className="flex items-center justify-between px-[5px] sm:px-[6.5px]">
          <div className="flex items-center gap-2 sm:gap-4">
            <Checkbox id="rememberMe" name="rememberMe" value="on" defaultChecked />
            <label
              htmlFor="rememberMe"
              className="text-xs-2 leading-[15px] text-muted-foreground sm:text-xs-1 sm:leading-[19.5px]"
            >
              {t("login.remember")}
            </label>
          </div>
          <Link
            href="/forgot-password"
            className="text-xs-1 leading-[19.5px] font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:underline"
          >
            {t("login.forgot")}
          </Link>
        </div>
      </form>

      <div className="flex w-full flex-col items-center gap-6 sm:max-w-[485px]">
        <Button type="submit" form="login-form" loading={pending} className="w-full">
          {t("login.submit")}
        </Button>
        {googleEnabled && (
          <div className="flex w-full flex-col gap-1 sm:gap-6">
            <AuthDivider />
            <GoogleButton action={signInWithGoogleAction} next={next} />
          </div>
        )}
        <FooterLink
          text={t("login.noAccount")}
          linkText={t("login.createAccount")}
          href={next ? { pathname: "/register", query: { next } } : "/register"}
        />
      </div>
    </div>
  );
}
