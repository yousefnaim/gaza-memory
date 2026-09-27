import { useTranslations } from "next-intl";

import { COLOR_SCALES, FONT_WEIGHTS, SEMANTIC_COLORS, SPACING, TYPE_SCALE } from "../tokens";
import { ShowcaseSection } from "./showcase-section";

export function ColorPalette() {
  const t = useTranslations("designSystem");

  return (
    <ShowcaseSection id="colors" title={t("colors")}>
      <div className="flex flex-col gap-6">
        {COLOR_SCALES.map((scale) => (
          <div key={scale.name}>
            <h3 className="mb-2 font-bold" dir="ltr">
              {scale.name}
            </h3>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {scale.steps.map((step) => (
                <div key={step} className="flex flex-col gap-1">
                  <div
                    className="h-14 rounded-md border border-black/5"
                    style={{ backgroundColor: `var(--color-${scale.name}-${step})` }}
                  />
                  <span className="text-xs-2 text-muted-foreground tabular" dir="ltr">
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <h3 className="mt-10 mb-3 font-bold">{t("semantic")}</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {SEMANTIC_COLORS.map((name) => (
          <div key={name} className="flex items-center gap-3 rounded-md border p-2">
            <div
              className="size-10 shrink-0 rounded-sm border border-black/5"
              style={{ backgroundColor: `var(--${name})` }}
            />
            <code className="text-xs-1" dir="ltr">
              {name}
            </code>
          </div>
        ))}
      </div>
    </ShowcaseSection>
  );
}

export function TypographyScale() {
  const t = useTranslations("designSystem");

  return (
    <ShowcaseSection id="typography" title={t("typography")}>
      <div className="flex flex-col divide-y">
        {TYPE_SCALE.map((type) => (
          <div key={type.token} className="py-4">
            <p className="mb-2 text-xs-1 text-muted-foreground tabular" dir="ltr">
              {type.token} · {type.px}px / LH {type.lh}px
            </p>
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              {FONT_WEIGHTS.map((weight) => (
                <span key={weight.label} className={`${type.className} ${weight.className}`}>
                  {t("typeSample")}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ShowcaseSection>
  );
}

export function RadiusAndSpacing() {
  const t = useTranslations("designSystem");

  return (
    <>
      <ShowcaseSection id="radius" title={t("radius")}>
        <div className="flex flex-wrap gap-6">
          {[
            ["rounded-md", "12px"],
            ["rounded-lg", "16px"],
          ].map(([className, label]) => (
            <div key={label} className={`flex size-28 items-center justify-center border bg-muted ${className}`}>
              <code className="text-xs-1" dir="ltr">
                {label}
              </code>
            </div>
          ))}
          {[
            ["shadow-input", "input"],
            ["shadow-focus", "focus"],
            ["shadow-dropdown", "dropdown"],
          ].map(([className, label]) => (
            <div
              key={label}
              className={`flex size-28 items-center justify-center rounded-lg bg-background ${className}`}
            >
              <code className="text-xs-1" dir="ltr">
                {label}
              </code>
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection id="spacing" title={t("spacing")}>
        <div className="flex items-end gap-3 overflow-x-auto pb-2">
          {SPACING.map((px) => (
            <div key={px} className="flex flex-col items-center gap-2">
              <div className="rounded-sm bg-info-100" style={{ width: px, height: 160 }} />
              <span className="text-xs-2 text-muted-foreground tabular" dir="ltr">
                {px}
              </span>
            </div>
          ))}
        </div>
      </ShowcaseSection>
    </>
  );
}
