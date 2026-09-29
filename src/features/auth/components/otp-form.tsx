"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { InputOTP } from "@/components/ui/input-otp";
import { useFormAction } from "@/hooks/use-form-action";

import { resendOtpAction, verifyEmailAction, verifyResetOtpAction } from "../actions";
import { FooterLink } from "./parts";

type OtpFormProps = {
  purpose: "email-verification" | "forget-password";
  /** Seconds left before another code may be requested (from the flow cookie). */
  initialCooldown: number;
};

function formatClock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * Figma "رمز التحقق" (desktop 99:9721, mobile 46:5706): six boxes, then the
 * resend row (countdown at the start, "resend" at the end), "Next", and
 * "back to sign in". Submits automatically once six digits are entered.
 */
export function OtpForm({ purpose, initialCooldown }: OtpFormProps) {
  const t = useTranslations("auth");
  const action = purpose === "email-verification" ? verifyEmailAction : verifyResetOtpAction;
  const { formProps, pending, errorFor, reset } = useFormAction(action, { toastOnError: true });
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(initialCooldown);
  const [resending, startResend] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const otpError = errorFor("otp");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  function resend() {
    startResend(async () => {
      const result = await resendOtpAction();
      if (result.ok) {
        toast.success(result.message);
        setCode("");
        reset();
      } else {
        toast.error(result.message);
      }
      if (result.data?.retryAfterSec) setCooldown(result.data.retryAfterSec);
    });
  }

  return (
    <div className="flex w-full flex-col items-center gap-12">
      <form
        ref={formRef}
        id="otp-form"
        {...formProps}
        noValidate
        className="flex w-full flex-col items-center gap-2 pt-6 sm:max-w-[440px]"
      >
        <InputOTP
          name="otp"
          value={code}
          onChange={(value) => {
            setCode(value);
            if (otpError) reset();
          }}
          onComplete={() => formRef.current?.requestSubmit()}
          label={t("otp.label")}
          invalid={!!otpError}
          disabled={pending}
          autoFocus
          aria-describedby={otpError ? "otp-error" : undefined}
        />
        <FieldError id="otp-error" className="text-center">
          {otpError}
        </FieldError>
      </form>

      <div className="flex w-full flex-col items-center gap-6 sm:max-w-[485px]">
        <div className="flex w-full items-center justify-between text-xs-1 leading-[19.5px] font-medium text-primary">
          <span dir="ltr" className="tabular" aria-live="off">
            {cooldown > 0 ? formatClock(cooldown) : ""}
          </span>
          <button
            type="button"
            onClick={resend}
            disabled={cooldown > 0 || resending}
            className="underline-offset-4 outline-none hover:underline focus-visible:underline disabled:cursor-not-allowed disabled:text-hint disabled:no-underline"
          >
            {t("otp.resend")}
          </button>
        </div>
        <Button type="submit" form="otp-form" loading={pending} disabled={code.length !== 6} className="w-full">
          {t("next")}
        </Button>
        <FooterLink linkText={t("backToLogin")} href="/login" />
      </div>
    </div>
  );
}
