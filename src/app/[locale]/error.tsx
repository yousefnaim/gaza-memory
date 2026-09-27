"use client";

import { useTranslations } from "next-intl";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("error");

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <Icon name="danger-circle" size={48} className="text-destructive" />
      <h1 className="text-display-2xl font-bold">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <Button onClick={reset} className="mt-2">
        {t("retry")}
      </Button>
    </main>
  );
}
