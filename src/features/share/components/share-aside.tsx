import Image from "next/image";
import { useTranslations } from "next-intl";

/**
 * "قبل أن تبدأ": a deep-green card (the CTA gradient) with a leaf badge, the
 * title and blurb, three tips with ticks, and the autosave note below it.
 */
export function ShareAside() {
  const t = useTranslations("share.aside");
  const tips = t.raw("tips") as string[];

  return (
    <aside className="flex flex-col gap-3">
      <div className="relative isolate flex flex-col gap-4 overflow-hidden rounded-lg bg-cta p-6 text-primary-foreground shadow-card">
        <div aria-hidden className="absolute inset-0 -z-10 bg-cta-gradient opacity-90" />
        <span className="flex size-10 items-center justify-center rounded-full bg-primary-foreground/10">
          <Image src="/home/icons/sprout.svg" alt="" width={20} height={20} />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="text-display-lg leading-[30px] font-bold">{t("title")}</h2>
          <p className="text-xs-1 leading-[19.5px] text-cta-muted">{t("body")}</p>
        </div>
        <ul className="flex flex-col gap-3 border-t border-primary-foreground/15 pt-4">
          {tips.map((tip) => (
            <li key={tip} className="flex items-start gap-2 text-xs-1 leading-[19.5px]">
              <span
                aria-hidden
                className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-marker-ok text-cta"
              >
                <svg viewBox="0 0 12 9" width="8" height="6" fill="none">
                  <path
                    d="M1 4.5 4.2 7.5 11 1"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
      <p className="flex items-center gap-2 px-1 text-xs-2 text-description">
        <Image src="/map/icons/bookmark.svg" alt="" width={11} height={11} />
        {t("draft")}
      </p>
    </aside>
  );
}
