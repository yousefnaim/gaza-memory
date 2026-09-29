import { useTranslations } from "next-intl";

import { Logo } from "@/components/shared/logo";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Figma header "Button" (node 73:1836): 38px badge + "ذاكرة غزة" in Amiri
 * Bold 16.8 over the 9.6px tagline. `inverse` is the white version shown on
 * the photo in the mobile auth screens (node 29:2044).
 */
export function BrandLockup({
  variant = "default",
  className,
}: {
  variant?: "default" | "inverse";
  className?: string;
}) {
  const t = useTranslations("app");
  const inverse = variant === "inverse";

  return (
    <Link
      href="/"
      className={cn(
        "flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <Logo size={38} label="" className="size-[37.995px] rounded-[6px]" />
      <span className="flex min-w-[94.427px] flex-col items-start">
        <span
          className={cn(
            "font-brand text-[16.8px] leading-[20.16px] font-bold whitespace-nowrap",
            inverse ? "text-primary-foreground" : "text-primary",
          )}
        >
          {t("name")}
        </span>
        <span
          className={cn(
            "text-[9.6px] leading-[14.4px] whitespace-nowrap",
            inverse ? "text-primary-foreground" : "text-description",
          )}
        >
          {t("shortTagline")}
        </span>
      </span>
    </Link>
  );
}
