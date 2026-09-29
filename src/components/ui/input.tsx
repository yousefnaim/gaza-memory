import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

import { Icon, type IconName } from "@/components/icons/icon";

/*
 * Figma "input" (node 1:5314): radius 16, 24px inline padding, neutral-100
 * border with a soft shadow. Focus → primary-300 border + green glow,
 * success → success-500, error (aria-invalid) → error-500 border and text,
 * disabled → neutral-200 fill. The frame carries the styles so icons sit
 * inside it; the <input> itself is unstyled.
 */
const inputFrameVariants = cva(
  "group/input relative flex w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-background px-6 text-foreground shadow-input transition-[border-color,box-shadow] has-focus-visible:border-ring has-focus-visible:shadow-focus has-disabled:bg-disabled has-disabled:text-disabled-foreground has-aria-invalid:border-destructive has-aria-invalid:text-destructive data-[status=success]:border-success [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-placeholder [&_svg:not([class*='size-'])]:size-6",
  {
    variants: {
      size: {
        sm: "h-11 text-xs leading-[1.4]",
        md: "h-12 text-base font-medium",
        lg: "h-19 text-base font-medium",
      },
    },
    defaultVariants: { size: "md" },
  },
);

type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputFrameVariants> & {
    /** Visual validation state; errors come from `aria-invalid`. */
    status?: "success";
    startIcon?: IconName;
    endIcon?: IconName;
    /** Interactive element after the input (e.g. the password visibility toggle). */
    endAdornment?: React.ReactNode;
    /** Class for the outer frame (width, margins). */
    className?: string;
    inputClassName?: string;
  };

function Input({
  className,
  inputClassName,
  size = "md",
  status,
  startIcon,
  endIcon,
  endAdornment,
  type,
  ...props
}: InputProps) {
  return (
    <div
      data-slot="input-frame"
      data-size={size}
      data-status={status}
      className={cn(inputFrameVariants({ size }), className)}
    >
      {startIcon && <Icon name={startIcon} />}
      <input
        type={type}
        data-slot="input"
        className={cn(
          "h-full w-full min-w-0 bg-transparent outline-none file:me-3 file:border-0 file:bg-transparent file:font-medium placeholder:text-placeholder disabled:cursor-not-allowed",
          inputClassName,
        )}
        {...props}
      />
      {endIcon && <Icon name={endIcon} />}
      {endAdornment}
    </div>
  );
}

export { Input, inputFrameVariants };
