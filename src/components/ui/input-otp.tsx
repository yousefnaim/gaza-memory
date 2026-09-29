"use client";

import * as React from "react";
import { OTPInput, OTPInputContext, REGEXP_ONLY_DIGITS } from "input-otp";

import { cn } from "@/lib/utils";

/*
 * Figma OTP boxes (node 99:9808): 48×56, radius 8, 8px gap, hairline
 * `otp-border`. Digits always read left-to-right, even in RTL. On narrow
 * screens the boxes shrink evenly so all of them fit (down to 320px).
 */

type InputOTPProps = {
  length?: number;
  /** Accessible label for the whole code. */
  label: string;
  invalid?: boolean;
  name?: string;
  value?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
  containerClassName?: string;
  "aria-describedby"?: string;
};

function InputOTP({ length = 6, label, invalid, className, containerClassName, ...props }: InputOTPProps) {
  return (
    <OTPInput
      {...props}
      maxLength={length}
      pattern={REGEXP_ONLY_DIGITS}
      inputMode="numeric"
      autoComplete="one-time-code"
      aria-label={label}
      aria-invalid={invalid || undefined}
      containerClassName={cn("flex w-full items-center justify-center has-disabled:opacity-60", containerClassName)}
      className={cn("disabled:cursor-not-allowed", className)}
    >
      <div dir="ltr" className="flex w-full max-w-110 justify-center gap-2" data-slot="input-otp-group">
        {Array.from({ length }, (_, index) => (
          <InputOTPSlot key={index} index={index} invalid={invalid} />
        ))}
      </div>
    </OTPInput>
  );
}

function InputOTPSlot({ index, invalid }: { index: number; invalid?: boolean }) {
  const context = React.useContext(OTPInputContext);
  const slot = context.slots[index];
  const { char, hasFakeCaret, isActive } = slot ?? {};

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive || undefined}
      data-invalid={invalid || undefined}
      className={cn(
        "relative flex aspect-[48/56] max-w-12 min-w-0 flex-1 items-center justify-center rounded-sm border-[0.833px] border-otp-border bg-background text-display-lg font-bold text-foreground tabular transition-[border-color,box-shadow]",
        "data-invalid:border-destructive data-active:border-ring data-active:shadow-focus",
      )}
    >
      {char}
      {hasFakeCaret && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <span className="h-6 w-px animate-caret-blink bg-foreground duration-1000" />
        </span>
      )}
    </div>
  );
}

export { InputOTP };
