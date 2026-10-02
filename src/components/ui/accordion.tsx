"use client";

import * as React from "react";
import { cn } from "cn";
import { Accordion as AccordionPrimitive } from "radix-ui";

/*
 * Figma "FAQItem" (node 163:1669): 16px-radius card with a 1.5px hairline,
 * 24×20 padding, question at the start and a 28px "+" tile at the end that
 * turns into "×" when open.
 */

function Accordion(props: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />;
}

function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("overflow-hidden rounded-lg border-[1.5px] border-muted/70 bg-card", className)}
      {...props}
    />
  );
}

function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/trigger flex flex-1 items-center justify-between gap-4 px-6 py-5 text-start text-base text-faq-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
          className,
        )}
        {...props}
      >
        {children}
        <span
          aria-hidden
          className="flex size-7 shrink-0 items-center justify-center rounded-[14px] border-[1.5px] border-primary-foreground/10 bg-primary-foreground/5 text-muted-foreground transition-transform duration-200 group-data-open/trigger:rotate-45"
        >
          <svg viewBox="0 0 12 12" width={12} height={12} fill="none">
            <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden data-open:animate-[accordion-down_200ms_ease-out] data-closed:animate-[accordion-up_200ms_ease-out]"
      {...props}
    >
      <div className={cn("px-6 pb-5 text-base text-muted-foreground", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
