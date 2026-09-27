import { useTranslations } from "next-intl";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";

import { ShowcaseSection } from "./showcase-section";

const SIZES = [
  { size: "sm", icon: "icon-sm", label: "small" },
  { size: "md", icon: "icon", label: "medium" },
  { size: "lg", icon: "icon-lg", label: "large" },
] as const;

const COLUMNS = ["default", "hover", "pressed", "iconEnd", "iconStart", "iconOnly", "disabled", "loading"] as const;

// Static previews of the interactive states (the real ones come from :hover / :active).
const STATE_PREVIEW = {
  primary: {
    hover: "border-primary-hover bg-primary-hover",
    pressed: "border-primary-active bg-primary-active",
  },
  secondary: {
    hover: "border-primary-hover text-primary-hover",
    pressed: "border-primary-active text-primary-active",
  },
} as const;

export function ButtonShowcase() {
  const t = useTranslations("designSystem");

  return (
    <ShowcaseSection id="buttons" title={t("buttons")}>
      {(["primary", "secondary"] as const).map((variant) => (
        <div key={variant} className="mb-10 overflow-x-auto">
          <h3 className="mb-4 font-bold">{t(variant)}</h3>
          <table className="border-separate border-spacing-x-4 border-spacing-y-3">
            <thead>
              <tr className="text-xs-1 text-muted-foreground">
                <th />
                {COLUMNS.map((col) => (
                  <th key={col} className="text-start font-medium">
                    {t(col)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SIZES.map(({ size, icon, label }) => (
                <tr key={size}>
                  <th className="text-start text-xs-1 font-medium text-muted-foreground">{t(label)}</th>
                  <td>
                    <Button variant={variant} size={size}>
                      {t("send")}
                    </Button>
                  </td>
                  <td>
                    <Button variant={variant} size={size} className={STATE_PREVIEW[variant].hover}>
                      {t("send")}
                    </Button>
                  </td>
                  <td>
                    <Button variant={variant} size={size} className={STATE_PREVIEW[variant].pressed}>
                      {t("send")}
                    </Button>
                  </td>
                  <td>
                    <Button variant={variant} size={size}>
                      {t("send")}
                      <Icon name="send" />
                    </Button>
                  </td>
                  <td>
                    <Button variant={variant} size={size}>
                      <Icon name="send" />
                      {t("send")}
                    </Button>
                  </td>
                  <td>
                    <Button variant={variant} size={icon} aria-label={t("send")}>
                      <Icon name="send" />
                    </Button>
                  </td>
                  <td>
                    <Button variant={variant} size={size} disabled>
                      <Icon name="send" />
                      {t("send")}
                    </Button>
                  </td>
                  <td>
                    <Button variant={variant} size={size} loading>
                      {t("loading")}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-3" dir="ltr">
        <Button variant="outline">outline</Button>
        <Button variant="ghost">ghost</Button>
        <Button variant="destructive">destructive</Button>
        <Button variant="link">link</Button>
      </div>
    </ShowcaseSection>
  );
}
