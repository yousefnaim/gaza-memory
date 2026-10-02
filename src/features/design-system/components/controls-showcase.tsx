"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Icon } from "@/components/icons/icon";
import { ChoiceCard, ChoiceCardGroup } from "@/components/shared/choice-card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { ShowcaseSection } from "./showcase-section";

export function ControlsShowcase() {
  const t = useTranslations("designSystem");

  return (
    <>
      <ShowcaseSection id="dropdown" title={t("dropdown")}>
        <div className="grid max-w-3xl gap-6 md:grid-cols-2">
          <Select>
            <SelectTrigger aria-label={t("dropdown")}>
              <SelectValue placeholder={t("choose")} />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  <Icon name="message" />
                  {t("option", { n })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select disabled>
            <SelectTrigger aria-label={t("disabled")}>
              <SelectValue placeholder={t("disabled")} />
            </SelectTrigger>
            <SelectContent />
          </Select>
        </div>
      </ShowcaseSection>

      <ShowcaseSection id="checkbox" title={t("checkbox")}>
        <div className="flex flex-wrap items-center gap-8">
          <Field orientation="horizontal" className="w-auto">
            <Checkbox id="agree" />
            <FieldLabel htmlFor="agree" className="text-base font-medium">
              {t("agree")}
            </FieldLabel>
          </Field>
          <Checkbox defaultChecked aria-label={t("active")} />
          <Checkbox disabled aria-label={t("disabled")} />
          <Checkbox disabled defaultChecked aria-label={t("disabled")} />
        </div>
      </ShowcaseSection>

      <ShowcaseSection id="accordion" title={t("accordion")}>
        <Accordion type="single" collapsible defaultValue="open" className="flex max-w-[900px] flex-col gap-3">
          <AccordionItem value="open">
            <AccordionTrigger>{t("accordionQuestion")}</AccordionTrigger>
            <AccordionContent>{t("accordionAnswer")}</AccordionContent>
          </AccordionItem>
          <AccordionItem value="closed">
            <AccordionTrigger>{t("accordionQuestion")}</AccordionTrigger>
            <AccordionContent>{t("accordionAnswer")}</AccordionContent>
          </AccordionItem>
        </Accordion>
      </ShowcaseSection>

      <ShowcaseSection id="cards" title={t("cards")} description={t("accountType")}>
        <ChoiceCardGroup
          name="accountType"
          defaultValue="journalist"
          className="max-w-md"
          aria-label={t("accountType")}
        >
          <ChoiceCard value="witness" icon="profile" title={t("witness")} description={t("witnessDescription")} />
          <ChoiceCard
            value="journalist"
            icon="camera"
            title={t("journalist")}
            description={t("journalistDescription")}
          />
        </ChoiceCardGroup>
      </ShowcaseSection>

      <ShowcaseSection id="toast" title={t("toast")}>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => toast.success(t("toastMessage"))}>
            {t("success")}
          </Button>
          <Button variant="secondary" onClick={() => toast.error(t("errorMessage"))}>
            {t("error")}
          </Button>
        </div>
      </ShowcaseSection>
    </>
  );
}
