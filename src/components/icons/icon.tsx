import { cn } from "@/lib/utils";

import { iconly } from "./iconly";

export type IconName = keyof typeof iconly;

/** Icons that point somewhere and must face the other way in RTL. */
const DIRECTIONAL = new Set<IconName>([
  "arrow-left",
  "arrow-left-2",
  "arrow-left-3",
  "arrow-left-circle",
  "arrow-left-square",
  "arrow-right",
  "arrow-right-2",
  "arrow-right-3",
  "arrow-right-circle",
  "arrow-right-square",
  "send",
  "login",
  "logout",
]);

type IconProps = Omit<React.ComponentProps<"svg">, "children" | "viewBox"> & {
  name: IconName;
  /** Pixel size; defaults to the Figma 24px grid. Override with `className="size-…"` too. */
  size?: number;
  /** Accessible label. Omit for decorative icons (the default). */
  label?: string;
};

/** Design-system icon (Iconly · Regular · Outline). Inherits color from `currentColor`. */
export function Icon({ name, size = 24, label, className, ...props }: IconProps) {
  const icon = iconly[name];
  return (
    <svg
      data-slot="icon"
      viewBox={icon.viewBox}
      width={size}
      height={size}
      fill="currentColor"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={cn("shrink-0", DIRECTIONAL.has(name) && "rtl:-scale-x-100", className)}
      {...props}
    >
      {icon.body}
    </svg>
  );
}
