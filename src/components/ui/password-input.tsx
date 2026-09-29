"use client";

import * as React from "react";

import { Icon } from "@/components/icons/icon";
import { Input } from "@/components/ui/input";

type PasswordInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "type" | "startIcon" | "endIcon" | "endAdornment"
> & {
  /** Accessible labels for the visibility toggle (translated by the caller). */
  showLabel: string;
  hideLabel: string;
};

/**
 * Figma password field: lock icon at the start, eye toggle at the end
 * (Iconly "Hide" while masked, "Show" while revealed).
 */
function PasswordInput({ showLabel, hideLabel, autoComplete = "current-password", ...props }: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false);

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      startIcon="lock"
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          className="-m-2 flex shrink-0 items-center justify-center rounded-sm p-2 text-placeholder outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Icon name={visible ? "show" : "hide"} />
        </button>
      }
    />
  );
}

export { PasswordInput };
