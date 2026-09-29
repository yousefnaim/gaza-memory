"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";

import { Icon, type IconName } from "@/components/icons/icon";
import { cn } from "@/lib/utils";

/**
 * Figma "Component 21" (node 28:2024) — pick-one cards such as the account
 * type (شاهد / صحفي): 203×176, radius 16, 2px border; the selected card
 * turns primary with a white icon tile.
 *
 * `ChoiceCard` is a radio (Radix RadioGroup, submits like a native input when
 * `name` is set). `choiceCardVariants` + `ChoiceCardBody` style other
 * elements — e.g. a link — the same way; there the "selected" look shows on
 * hover/focus.
 */

const choiceCardBase =
  "group/choice flex min-h-44 flex-col items-center gap-2.5 rounded-lg border-2 border-muted bg-card p-4.5 text-center text-card-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

// Selected (radio checked) look.
const checkedStyles =
  "hover:border-ring disabled:cursor-not-allowed disabled:opacity-60 data-[state=checked]:border-primary-hover data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=checked]:**:data-[slot=choice-icon]:bg-primary-foreground data-[state=checked]:**:data-[slot=choice-icon]:text-primary-hover data-[state=checked]:**:data-[slot=choice-description]:text-primary-foreground";

// Same look on hover / keyboard focus, for link cards.
const activeStyles =
  "hover:border-primary-hover hover:bg-primary hover:text-primary-foreground hover:**:data-[slot=choice-icon]:bg-primary-foreground hover:**:data-[slot=choice-icon]:text-primary-hover hover:**:data-[slot=choice-description]:text-primary-foreground focus-visible:border-primary-hover focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:**:data-[slot=choice-icon]:bg-primary-foreground focus-visible:**:data-[slot=choice-icon]:text-primary-hover focus-visible:**:data-[slot=choice-description]:text-primary-foreground";

function choiceCardVariants({ interactive = "radio" }: { interactive?: "radio" | "link" } = {}) {
  return cn(choiceCardBase, interactive === "link" ? activeStyles : checkedStyles);
}

type IconProp = IconName | React.ReactNode;

function ChoiceCardBody({ icon, title, description }: { icon: IconProp; title: string; description?: string }) {
  return (
    <>
      <span
        data-slot="choice-icon"
        className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors"
      >
        {typeof icon === "string" ? <Icon name={icon as IconName} /> : icon}
      </span>
      <span className="text-base font-semibold">{title}</span>
      {description && (
        <span data-slot="choice-description" className="text-xs leading-[19px] text-muted-foreground transition-colors">
          {description}
        </span>
      )}
    </>
  );
}

function ChoiceCardGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="choice-card-group"
      className={cn("grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4", className)}
      {...props}
    />
  );
}

type ChoiceCardProps = Omit<React.ComponentProps<typeof RadioGroupPrimitive.Item>, "children"> & {
  icon: IconProp;
  title: string;
  description?: string;
};

function ChoiceCard({ icon, title, description, className, ...props }: ChoiceCardProps) {
  return (
    <RadioGroupPrimitive.Item data-slot="choice-card" className={cn(choiceCardVariants(), className)} {...props}>
      <ChoiceCardBody icon={icon} title={title} description={description} />
    </RadioGroupPrimitive.Item>
  );
}

export { ChoiceCard, ChoiceCardBody, ChoiceCardGroup, choiceCardVariants };
