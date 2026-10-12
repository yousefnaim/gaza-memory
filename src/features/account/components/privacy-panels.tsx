"use client";

import { useTranslations } from "next-intl";
import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";

import { Icon, type IconName } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Link } from "@/i18n/navigation";

import { requestAccountDeletion, updatePrivacySwitch } from "../actions";
import { PRIVACY_SWITCHES, type PrivacySwitch } from "../schemas";

type PrivacyPanelsProps = {
  values: Record<PrivacySwitch, boolean>;
  deletionRequested: boolean;
};

/**
 * "الخصوصية والأمان": the visibility switches (saved at once, optimistically),
 * the security rows (change password, download my data) and the red
 * "حذف الحساب" card whose button asks to confirm and then records the request.
 */
export function PrivacyPanels({ values, deletionRequested }: PrivacyPanelsProps) {
  const t = useTranslations("account.privacyPage");
  const [, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(
    values,
    (state, patch: Partial<Record<PrivacySwitch, boolean>>) => ({
      ...state,
      ...patch,
    }),
  );
  const [confirming, setConfirming] = useState(false);
  const [requested, setRequested] = useState(deletionRequested);
  const [sending, startSending] = useTransition();

  function toggle(key: PrivacySwitch, value: boolean) {
    startTransition(async () => {
      setOptimistic({ [key]: value });
      const result = await updatePrivacySwitch(key, value);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  }

  function sendDeletion() {
    startSending(async () => {
      const result = await requestAccountDeletion();
      if (result.ok) {
        setRequested(true);
        setConfirming(false);
        toast.success(result.message);
      } else toast.error(result.message);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <Panel icon="show" title={t("visibility.title")} subtitle={t("visibility.subtitle")}>
        <ul className="flex flex-col divide-y divide-panel-divider">
          {PRIVACY_SWITCHES.map((key) => (
            <li key={key} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
              <label htmlFor={`switch-${key}`} className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5">
                <span className="text-xs-1 leading-[19.5px] font-bold text-foreground">
                  {t(`switches.${key}.title`)}
                </span>
                <span className="text-xs-2 leading-[15px] text-subtle-foreground">
                  {t(`switches.${key}.description`)}
                </span>
              </label>
              <Switch id={`switch-${key}`} checked={optimistic[key]} onCheckedChange={(value) => toggle(key, value)} />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel icon="lock" title={t("security.title")} subtitle={t("security.subtitle")}>
        <ul className="flex flex-col divide-y divide-panel-divider">
          <li>
            <Link
              href="/forgot-password"
              className="flex items-center justify-between gap-4 py-4 pt-0 outline-none hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="flex flex-col gap-0.5">
                <span className="text-xs-1 leading-[19.5px] font-bold text-foreground">{t("password.title")}</span>
                <span className="text-xs-2 leading-[15px] text-subtle-foreground">{t("password.description")}</span>
              </span>
              <Icon name="arrow-left-2" size={16} className="text-subtle-foreground" />
            </Link>
          </li>
          <li>
            <a
              href="/api/account/export"
              download
              className="flex items-center justify-between gap-4 py-4 pb-0 outline-none hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="flex flex-col gap-0.5">
                <span className="text-xs-1 leading-[19.5px] font-bold text-foreground">{t("download.title")}</span>
                <span className="text-xs-2 leading-[15px] text-subtle-foreground">{t("download.description")}</span>
              </span>
              <Icon name="download" size={16} className="text-subtle-foreground" />
            </a>
          </li>
        </ul>
      </Panel>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-destructive/20 bg-destructive-subtle p-6 shadow-card">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-card text-destructive">
            <Icon name="delete" size={20} />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-display-lg leading-[30px] font-bold text-foreground">{t("delete.title")}</h2>
            <p className="max-w-[560px] text-xs-2 leading-[15px] text-muted-foreground">
              {requested ? t("delete.pending") : t("delete.description")}
            </p>
          </div>
        </div>
        {!requested && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirming(true)}
            className="h-10 border-destructive/40 px-5 text-xs-1 text-destructive hover:bg-card"
          >
            {t("delete.action")}
          </Button>
        )}
      </section>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("delete.confirmTitle")}</DialogTitle>
            <DialogDescription>{t("delete.confirmBody")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setConfirming(false)}>
              {t("delete.cancel")}
            </Button>
            <Button type="button" variant="destructive" disabled={sending} onClick={sendDeletion}>
              {t("delete.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Panel({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-5 rounded-lg border border-card-border/70 bg-card p-6 shadow-card">
      <header className="flex items-start gap-3 border-b border-panel-divider pb-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-tag-subtle text-primary">
          <Icon name={icon} size={20} />
        </span>
        <div className="flex flex-col gap-0.5">
          <h2 className="text-display-lg leading-[30px] font-bold text-foreground">{title}</h2>
          <p className="text-xs-2 leading-[15px] text-subtle-foreground">{subtitle}</p>
        </div>
      </header>
      {children}
    </section>
  );
}
