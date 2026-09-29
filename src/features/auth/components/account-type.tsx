"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { JournalistIcon, WitnessIcon } from "@/components/icons/brand";
import { ChoiceCard, ChoiceCardBody, ChoiceCardGroup, choiceCardVariants } from "@/components/shared/choice-card";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useFormAction } from "@/hooks/use-form-action";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { onboardingWitnessAction } from "../actions";
import { FooterLink, TermsCheckbox } from "./parts";

/*
 * Figma "اختر نوع الحساب" (desktop 99:9925, mobile 46:5881): two 203×176
 * cards side by side (stacked on phones) and "continue as a guest".
 */

const cardLayout = "w-full max-w-[203px] sm:w-[203px]";

function useCards() {
  const t = useTranslations("auth.choose");
  return [
    {
      value: "WITNESS" as const,
      icon: <WitnessIcon />,
      title: t("witness"),
      description: t("witnessDescription"),
    },
    {
      value: "JOURNALIST" as const,
      icon: <JournalistIcon />,
      title: t("journalist"),
      description: t("journalistDescription"),
    },
  ];
}

/** Sign-up entry: each card links to its form. */
export function AccountTypeLinks({ next }: { next?: string }) {
  const t = useTranslations("auth.choose");
  const cards = useCards();
  const hrefFor = (value: "WITNESS" | "JOURNALIST") => {
    const pathname = value === "WITNESS" ? "/register/witness" : "/register/journalist";
    return next ? { pathname, query: { next } } : pathname;
  };

  return (
    <div className="flex w-full flex-col items-center gap-6 sm:gap-12">
      <div className="flex w-full flex-col items-center justify-center gap-4 sm:flex-row sm:items-stretch">
        {cards.map((card) => (
          <Link
            key={card.value}
            href={hrefFor(card.value) as never}
            className={cn(choiceCardVariants({ interactive: "link" }), cardLayout)}
          >
            <ChoiceCardBody icon={card.icon} title={card.title} description={card.description} />
          </Link>
        ))}
      </div>
      <FooterLink linkText={t("guest")} href="/" />
    </div>
  );
}

/**
 * Google onboarding: pick a type, accept the terms, continue. Witnesses
 * finish here; journalists go on to the details form.
 */
export function AccountTypeOnboarding({ next }: { next?: string }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const cards = useCards();
  const [choice, setChoice] = useState<"WITNESS" | "JOURNALIST" | "">("");
  const [roleError, setRoleError] = useState<string>();
  const { formProps, pending, errorFor } = useFormAction(onboardingWitnessAction);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (!choice) {
      event.preventDefault();
      setRoleError(t("errors.roleRequired"));
      return;
    }
    if (choice === "JOURNALIST") {
      event.preventDefault();
      router.push(next ? { pathname: "/onboarding/journalist", query: { next } } : "/onboarding/journalist");
      return;
    }
    formProps.onSubmit(event);
  }

  return (
    <form
      action={formProps.action}
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full flex-col items-center gap-6 sm:gap-12"
    >
      {next && <input type="hidden" name="next" value={next} />}
      <div className="flex w-full flex-col items-center gap-2">
        <ChoiceCardGroup
          value={choice}
          onValueChange={(value) => {
            setChoice(value as typeof choice);
            setRoleError(undefined);
          }}
          aria-label={t("choose.title")}
          className="flex w-full flex-col items-center justify-center gap-4 sm:flex-row sm:items-stretch"
        >
          {cards.map((card) => (
            <ChoiceCard
              key={card.value}
              value={card.value}
              icon={card.icon}
              title={card.title}
              description={card.description}
              className={cardLayout}
            />
          ))}
        </ChoiceCardGroup>
        <FieldError className="text-center">{roleError}</FieldError>
      </div>

      {choice === "WITNESS" && <TermsCheckbox error={errorFor("terms")} className="w-full sm:max-w-[422px]" />}

      <div className="flex w-full flex-col items-center gap-6 sm:max-w-[485px]">
        <Button type="submit" loading={pending} className="w-full">
          {t("choose.continue")}
        </Button>
      </div>
    </form>
  );
}
