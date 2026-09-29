"use client";

import { useTranslations } from "next-intl";

import { GoogleIcon, JournalistIcon, PaperclipIcon, WitnessIcon } from "@/components/icons/brand";
import { BrandLockup } from "@/components/shared/brand-lockup";
import { FileUpload } from "@/components/shared/file-upload";
import { LanguageToggle } from "@/components/shared/language-toggle";
import { InputOTP } from "@/components/ui/input-otp";
import { PasswordInput } from "@/components/ui/password-input";

import { ShowcaseSection } from "./showcase-section";

/** Shared pieces introduced by the auth screens (Figma page "ui login"). */
export function AuthShowcase() {
  const t = useTranslations("designSystem");
  const a = useTranslations("auth");

  return (
    <ShowcaseSection id="auth" title={t("auth")}>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <span className="text-xs-1 text-muted-foreground">InputOTP</span>
          <InputOTP label={a("otp.label")} />
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-xs-1 text-muted-foreground">PasswordInput</span>
          <PasswordInput
            placeholder={a("fields.passwordPlaceholder")}
            showLabel={a("fields.showPassword")}
            hideLabel={a("fields.hidePassword")}
          />
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-xs-1 text-muted-foreground">FileUpload</span>
          <FileUpload
            name="demo"
            accept=".pdf,.jpg,.jpeg,.png"
            maxBytes={10 * 1024 * 1024}
            reserve={async () => ({ ok: false, message: t("errorMessage") })}
            labels={{
              attach: a("upload.attach"),
              hint: a("upload.hint"),
              uploading: (percent) => a("upload.uploading", { percent }),
              replace: a("upload.replace"),
              remove: a("upload.remove"),
              tooLarge: a("errors.credentialTooLarge"),
              failed: a("errors.uploadFailed"),
            }}
          />
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-xs-1 text-muted-foreground">BrandLockup · LanguageToggle · brand icons</span>
          <div className="flex flex-wrap items-center gap-6">
            <BrandLockup />
            <div className="rounded-md bg-primary p-2">
              <BrandLockup variant="inverse" />
            </div>
            <LanguageToggle />
            <GoogleIcon />
            <PaperclipIcon className="text-primary" />
            <WitnessIcon className="text-primary" />
            <JournalistIcon className="text-primary" />
          </div>
        </div>
      </div>
    </ShowcaseSection>
  );
}
