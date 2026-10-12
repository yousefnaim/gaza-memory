import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

export const SHARE_STEPS = ["type", "details", "privacy", "review"] as const;
export type ShareStep = (typeof SHARE_STEPS)[number];

/**
 * Steps of "إضافة شهادة": a white card that overlaps the hero, with a numbered
 * disc and a label per step joined by a line; finished steps are filled green
 * with a tick, the current one is outlined and bold, the rest are muted.
 */
export function Stepper({ current }: { current: ShareStep }) {
  const t = useTranslations("share");
  const index = SHARE_STEPS.indexOf(current);

  return (
    <nav
      aria-label={t("stepper.label")}
      className="relative z-10 mx-auto -mt-14 w-full max-w-[1100px] rounded-lg border border-card-border/70 bg-card px-4 py-5 shadow-card sm:px-10"
    >
      <ol className="flex items-start justify-between gap-2">
        {SHARE_STEPS.map((step, i) => {
          const done = i < index;
          const active = i === index;
          return (
            <li
              key={step}
              aria-current={active ? "step" : undefined}
              className="relative flex flex-1 flex-col items-center gap-2 text-center"
            >
              {i > 0 && (
                <span
                  aria-hidden
                  className={cn("absolute top-[15px] h-0.5", i <= index ? "bg-primary" : "bg-muted")}
                  style={{ insetInlineStart: "-50%", width: "100%" }}
                />
              )}
              <span
                className={cn(
                  "relative z-10 flex size-8 items-center justify-center rounded-full border-2 text-xs-1 font-bold tabular",
                  done && "border-primary bg-primary text-primary-foreground",
                  active && "border-primary bg-card text-primary shadow-focus",
                  !done && !active && "border-muted bg-card text-subtle-foreground",
                )}
              >
                {done ? (
                  <svg viewBox="0 0 12 9" width="12" height="9" fill="none" aria-hidden>
                    <path
                      d="M1 4.5 4.2 7.5 11 1"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span
                className={cn(
                  "text-xs-2 leading-4 sm:text-xs-1",
                  active ? "font-bold text-primary" : "text-subtle-foreground",
                )}
              >
                {t(`steps.${step}`)}
                <span className="sr-only"> {done ? t("stepper.done") : active ? t("stepper.current") : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
