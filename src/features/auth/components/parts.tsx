"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

import { GoogleIcon } from "@/components/icons/brand";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/*
 * Building blocks shared by the auth forms, sized per Figma:
 * desktop labels 20px bold (journalist form 16px), mobile 16px; inputs keep
 * the design-system 48px frame, with 13px text / 16px icons on phones.
 */

/** Input frame overrides for phones (Figma mobile: 13px regular text, 16px icons). */
export const mobileInput = "max-sm:text-xs-1 max-sm:font-normal max-sm:[&_svg]:size-4";
/** Journalist form inputs (Figma: 13px regular text, 18px icons at every size). */
export const compactInput = "text-xs-1 font-normal [&_svg]:size-[18px]";

type AuthFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  /** `md` = 20px desktop labels; `sm` = 16px (journalist form). */
  size?: "md" | "sm";
  className?: string;
  children: React.ReactNode;
};

export function AuthField({ id, label, error, hint, size = "md", className, children }: AuthFieldProps) {
  return (
    <Field data-invalid={!!error || undefined} className={cn("gap-2", className)}>
      <FieldLabel
        htmlFor={id}
        className={cn(
          "w-full text-base leading-6 font-bold text-foreground",
          size === "md" && "sm:text-display-lg sm:leading-[30px]",
        )}
      >
        {label}
      </FieldLabel>
      {children}
      {hint && !error && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  );
}

/** aria props wiring an input to its hint / error text. */
export function describedBy(id: string, error?: string, hint?: string) {
  const ids = [error ? `${id}-error` : hint ? `${id}-hint` : null].filter(Boolean);
  return { "aria-invalid": error ? true : undefined, "aria-describedby": ids.join(" ") || undefined };
}

/** "أوافق على شروط الاستخدام وسياسة الخصوصية" — 13px desktop, 10px mobile, both links bold primary. */
export function TermsCheckbox({ error, className }: { error?: string; className?: string }) {
  const t = useTranslations("auth.terms");
  const link = (href: string) =>
    function TermsLink(chunks: React.ReactNode) {
      return (
        <Link href={href} className="font-bold text-primary underline-offset-4 hover:underline" target="_blank">
          {chunks}
        </Link>
      );
    };
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="flex items-center gap-2 sm:gap-4">
        <Checkbox
          id="terms"
          name="terms"
          value="on"
          aria-label={t("plain")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "terms-error" : undefined}
        />
        <label
          htmlFor="terms"
          className="text-xs-2 leading-[15px] text-muted-foreground sm:text-xs-1 sm:leading-[19.5px]"
        >
          {t.rich("sentence", { terms: link("/terms"), privacy: link("/privacy") })}
        </label>
      </div>
      <FieldError id="terms-error">{error}</FieldError>
    </div>
  );
}

/** Figma "Divider" (node 99:9482): hairlines with a 13px "أو", 16px padding. */
export function AuthDivider() {
  const t = useTranslations("auth");
  return (
    <div className="flex w-full items-center gap-4 py-4" role="separator" aria-label={t("or")}>
      <span className="h-px flex-1 bg-muted" />
      <span className="text-xs-1 leading-[19.5px] text-subtle-foreground">{t("or")}</span>
      <span className="h-px flex-1 bg-muted" />
    </div>
  );
}

/** Figma "Google Login Button" (node 99:9486): 48px, radius 12, gray-50 border, 16px bold. */
export function GoogleButton({ action, next }: { action: (formData: FormData) => Promise<void>; next?: string }) {
  const t = useTranslations("auth.login");
  return (
    <form action={action} className="w-full">
      {next && <input type="hidden" name="next" value={next} />}
      <Button
        type="submit"
        variant="outline"
        className="h-12 w-full gap-3 border-muted text-base font-bold text-muted-foreground hover:bg-muted/40"
      >
        {t("google")}
        <GoogleIcon />
      </Button>
    </form>
  );
}

/** "ليس لديك حساب؟ إنشاء حساب" — 13px, the action in bold primary. */
export function FooterLink({
  text,
  linkText,
  href,
}: {
  text?: string;
  linkText: string;
  href: string | { pathname: string; query?: Record<string, string> };
}) {
  return (
    <p className="w-full text-center text-xs-1 leading-[19.5px] font-medium text-subtle-foreground">
      {text && <>{text} </>}
      <Link
        href={href as never}
        className={cn(
          "underline-offset-4 outline-none hover:underline focus-visible:underline",
          text ? "font-bold text-primary" : "font-medium",
        )}
      >
        {linkText}
      </Link>
    </p>
  );
}

/**
 * Figma "correct 1" (node 99:9900): the 150px success mark, rebuilt from its
 * exported layers — light shadow disc, dark disc, white check.
 */
export function SuccessMark() {
  return (
    <div aria-hidden className="relative size-[150px] shrink-0 overflow-clip">
      <div
        className="absolute inset-[11.24%_13.99%_12.66%_14.32%] mask-luminance mask-no-clip mask-no-repeat"
        style={{
          maskImage: "url(/auth/success-mask-1.svg)",
          maskPosition: "-88.108px -16.86px",
          maskSize: "216.632px 150px",
        }}
      >
        <div className="absolute inset-[-0.88%_-0.93%]">
          <Image unoptimized fill src="/auth/success-shadow.svg" alt="" className="max-w-none" />
        </div>
      </div>
      <div
        className="absolute inset-[11%_13.67%_17.67%_14.33%] mask-luminance mask-no-clip mask-no-repeat"
        style={{
          maskImage: "url(/auth/success-mask-2.svg)",
          maskPosition: "-81.934px -16.5px",
          maskSize: "210.434px 150px",
        }}
      >
        <div className="absolute inset-[-0.93%]">
          <Image unoptimized fill src="/auth/success-circle.svg" alt="" className="max-w-none" />
        </div>
      </div>
      <div className="absolute inset-[38.71%_33.99%_38.27%_35.02%]">
        <div className="absolute inset-[-10.3%_-1.04%_29.24%_-0.07%]">
          <div className="absolute inset-[-26.79%_-15.96%_-61.39%_-15.96%]">
            <Image unoptimized fill src="/auth/success-check.svg" alt="" className="max-w-none" />
          </div>
        </div>
      </div>
    </div>
  );
}
