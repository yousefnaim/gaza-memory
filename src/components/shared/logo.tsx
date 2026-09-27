import Image from "next/image";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

type LogoProps = {
  /**
   * `badge` — the full brand square (white calligraphy on green), as in Figma.
   * `mark` — the calligraphy alone on a transparent background; it takes the
   * current text color, so `className="text-primary"` or `text-white` recolors it.
   */
  variant?: "badge" | "mark";
  /** Rendered height in px. */
  size?: number;
  className?: string;
  /** Accessible name (defaults to the app name); pass "" when the logo sits next to the app name. */
  label?: string;
};

// logo-mark.png is 663×1737 (trimmed); the badge is square.
const MARK_RATIO = 663 / 1737;

export function Logo({ variant = "badge", size = 48, className, label: labelProp }: LogoProps) {
  const t = useTranslations("app");
  const label = labelProp ?? t("name");

  if (variant === "mark") {
    return (
      <span
        role={label ? "img" : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
        className={cn("inline-block shrink-0 bg-current", className)}
        style={{
          width: Math.round(size * MARK_RATIO),
          height: size,
          mask: "url(/brand/logo-mark.png) center / contain no-repeat",
        }}
      />
    );
  }

  return (
    <Image
      src="/brand/logo.jpg"
      alt={label}
      width={size}
      height={size}
      className={cn("shrink-0 rounded-md", className)}
      priority
    />
  );
}
