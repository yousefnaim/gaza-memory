import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

import { Spinner } from "@/components/ui/spinner";

/*
 * Figma "button" (node 1:5174): radius 12, 16px bold label, 24px icons with a
 * 10px gap, heights 44 / 48 / 58. Primary and secondary share the same
 * hover → primary-400, pressed → primary-600, disabled → primary-200 ramp.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2.5 rounded-md border border-transparent bg-clip-padding text-base leading-[1.4] font-bold whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-6",
  {
    variants: {
      variant: {
        primary:
          "border-primary bg-primary text-primary-foreground hover:border-primary-hover hover:bg-primary-hover active:border-primary-active active:bg-primary-active disabled:border-primary-disabled disabled:bg-primary-disabled",
        secondary:
          "border-primary bg-background text-primary hover:border-primary-hover hover:text-primary-hover active:border-primary-active active:text-primary-active disabled:border-primary-disabled disabled:bg-primary-disabled disabled:text-primary-foreground",
        outline:
          "border-border bg-background text-foreground hover:bg-muted disabled:bg-disabled disabled:text-disabled-foreground aria-expanded:bg-muted",
        ghost: "text-foreground hover:bg-muted disabled:text-disabled-foreground aria-expanded:bg-muted",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground hover:border-destructive-hover hover:bg-destructive-hover active:border-destructive-active active:bg-destructive-active disabled:border-destructive-disabled disabled:bg-destructive-disabled",
        link: "h-auto! border-0 px-0! text-primary underline-offset-4 hover:underline disabled:text-disabled-foreground",
      },
      size: {
        /** Compact control for dense UI chrome (dialog close, table actions) — not in the Figma set. */
        xs: "h-8 gap-1.5 rounded-sm px-2.5 text-sm [&_svg:not([class*='size-'])]:size-4",
        sm: "h-11 px-6",
        md: "h-12 px-6",
        lg: "h-14.5 px-6",
        "icon-xs": "size-8 rounded-sm [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-11",
        icon: "size-12",
        "icon-lg": "size-14.5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Shows a spinner before the label and blocks interaction. */
    loading?: boolean;
  };

function Button({
  className,
  variant = "primary",
  size = "md",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Spinner />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
