"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";

import { Icon, type IconName } from "@/components/icons/icon";
import { cn } from "@/lib/utils";

/**
 * Figma "Component 21" (node 28:2024) — pick-one cards such as the account
 * type (شاهد / صحفي). Keyboard and form behavior come from Radix RadioGroup,
 * so it submits like a native radio input when `name` is set.
 */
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
  icon: IconName;
  title: string;
  description?: string;
};

function ChoiceCard({ icon, title, description, className, ...props }: ChoiceCardProps) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="choice-card"
      className={cn(
        "group/choice flex min-h-44 flex-col items-center gap-2.5 rounded-lg border-2 border-muted bg-card p-4.5 text-center text-card-foreground transition-colors outline-none hover:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 data-[state=checked]:border-primary-hover data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
        className,
      )}
      {...props}
    >
      <span className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground group-data-[state=checked]/choice:bg-primary-foreground group-data-[state=checked]/choice:text-primary">
        <Icon name={icon} />
      </span>
      <span className="text-base font-semibold">{title}</span>
      {description && (
        <span className="text-xs leading-[19px] text-muted-foreground group-data-[state=checked]/choice:text-primary-foreground">
          {description}
        </span>
      )}
    </RadioGroupPrimitive.Item>
  );
}

export { ChoiceCard, ChoiceCardGroup };
