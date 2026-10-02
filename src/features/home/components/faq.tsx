import { useTranslations } from "next-intl";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

import { accent, SectionHeading } from "@/components/shared/section-heading";

const QUESTIONS = ["anonymous", "materials", "publishing", "verification", "editing", "journalists"] as const;

/** Figma "Section" (node 163:1658): full-width white band, 900px column of FAQ items 12px apart. */
export function Faq() {
  const t = useTranslations("home.faq");

  return (
    <section className="bg-card px-4 py-8 lg:px-6">
      <div className="mx-auto flex w-full max-w-[900px] flex-col">
        <SectionHeading sprout={false}>{t.rich("title", { accent })}</SectionHeading>
        <p className="mx-auto mt-4 max-w-[440px] text-center text-base text-muted-foreground">{t("subtitle")}</p>
        <Accordion type="single" collapsible className="mt-16 flex flex-col gap-3">
          {QUESTIONS.map((key) => (
            <AccordionItem key={key} value={key}>
              <AccordionTrigger>{t(`items.${key}.q`)}</AccordionTrigger>
              <AccordionContent>{t(`items.${key}.a`)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
