import Image from "next/image";
import { cn } from "@/lib/utils";

/*
 * Figma "Frame 12" card: white, radius 24, 10px padding, content centred.
 * Desktop content is 507px (journalist 715px); mobile 312px with a 25/37.5
 * title and 13px subtitle. `spacing` is the heading → body gap per frame:
 *   form     66 desktop / 56 mobile (login, register, forgot)
 *   compact  48 / 32 (OTP, success, reset)
 *   choose   48 / 24 (account type)
 *   wide     56 / 24 (journalist)
 */

const gaps = {
  form: "gap-14 sm:gap-[66px]",
  compact: "gap-8 sm:gap-12",
  choose: "gap-6 sm:gap-12",
  wide: "gap-6 sm:gap-14",
} as const;

type AuthCardProps = {
  title: string;
  subtitle?: React.ReactNode;
  spacing?: keyof typeof gaps;
  wide?: boolean;
  /** Title size override (the choose screen uses the 31px 2xl style). */
  titleClassName?: string;
  /** Frame heights from Figma, e.g. "min-h-[690px] sm:min-h-[822px]". */
  className?: string;
  children: React.ReactNode;
};

export function AuthCard({
  title,
  subtitle,
  spacing = "form",
  wide,
  titleClassName,
  className,
  children,
}: AuthCardProps) {
  return (
    <div
      className={cn(
        "flex w-full items-center justify-center rounded-2xl bg-card p-2.5 py-4 text-card-foreground",
        wide ? "sm:max-w-[735px]" : "sm:max-w-[569px]",
        className,
      )}
    >
      <div
        className={cn(
          "flex w-full max-w-[312px] flex-col items-center",
          wide ? "sm:max-w-[715px]" : "sm:max-w-[507px]",
          gaps[spacing],
        )}
      >
        <div className="relative w-full max-w-[285px] text-center sm:max-w-none">
          <Image
            unoptimized
            src="/auth/leaf-small.svg"
            alt=""
            aria-hidden
            width={32}
            height={36}
            className="pointer-events-none absolute -end-6 top-0 h-[35.99px] w-[31.992px] select-none sm:-end-8"
          />
          <h1
            className={cn(
              "text-display-xl leading-[37.5px] font-bold text-heading sm:text-display-3xl sm:leading-[58.5px]",
              titleClassName,
            )}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mx-auto pt-1.5 text-xs-1 leading-[19.5px] text-description sm:text-display-lg sm:leading-[30px]">
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
