import * as React from "react";
import { cn } from "cn";

/** Multi-line sibling of Input — same Figma frame (radius 16, 24px padding, focus glow). */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-32 w-full rounded-lg border border-input bg-background px-6 py-4 text-base font-medium text-foreground shadow-input transition-[border-color,box-shadow] outline-none placeholder:text-placeholder focus-visible:border-ring focus-visible:shadow-focus disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-foreground aria-invalid:border-destructive aria-invalid:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
