import { useTranslations } from "next-intl";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { ShowcaseSection } from "./showcase-section";

const SIZES = [
  { size: "sm", label: "small" },
  { size: "md", label: "medium" },
  { size: "lg", label: "large" },
] as const;

export function InputShowcase() {
  const t = useTranslations("designSystem");
  const placeholder = t("emailPlaceholder");

  return (
    <ShowcaseSection id="inputs" title={t("inputs")}>
      <h3 className="mb-4 font-bold">{t("sizes")}</h3>
      <div className="grid gap-6 md:grid-cols-3">
        {SIZES.map(({ size, label }) => (
          <Field key={size} size={size}>
            <FieldLabel htmlFor={`email-${size}`}>
              {t("email")} · {t(label)}
            </FieldLabel>
            <Input id={`email-${size}`} size={size} type="email" dir="ltr" placeholder={placeholder} />
          </Field>
        ))}
      </div>

      <h3 className="mt-10 mb-4 font-bold">{t("states")}</h3>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Field>
          <FieldLabel htmlFor="state-default">{t("default")}</FieldLabel>
          <Input id="state-default" type="email" dir="ltr" placeholder={placeholder} />
        </Field>
        <Field>
          <FieldLabel htmlFor="state-active">{t("active")}</FieldLabel>
          {/* Static preview of the focus glow. */}
          <Input
            id="state-active"
            type="email"
            dir="ltr"
            placeholder={placeholder}
            className="border-ring shadow-focus"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="state-success">{t("success")}</FieldLabel>
          <Input id="state-success" type="email" dir="ltr" defaultValue={placeholder} status="success" />
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor="state-error">{t("error")}</FieldLabel>
          <Input
            id="state-error"
            type="email"
            dir="ltr"
            defaultValue={placeholder}
            aria-invalid
            aria-describedby="state-error-message"
          />
          <FieldError id="state-error-message">{t("errorMessage")}</FieldError>
        </Field>
        <Field data-disabled>
          <FieldLabel htmlFor="state-disabled">{t("disabled")}</FieldLabel>
          <Input id="state-disabled" type="email" dir="ltr" defaultValue={placeholder} disabled />
        </Field>
        <Field>
          <FieldLabel htmlFor="state-icons">{t("iconStart")}</FieldLabel>
          <Input id="state-icons" type="email" dir="ltr" placeholder={placeholder} startIcon="message" />
        </Field>
      </div>

      <Field className="mt-6">
        <FieldLabel htmlFor="story">{t("message")}</FieldLabel>
        <Textarea id="story" placeholder={t("messagePlaceholder")} />
      </Field>
    </ShowcaseSection>
  );
}
