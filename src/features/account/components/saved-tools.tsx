"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Icon } from "@/components/icons/icon";
import { Input } from "@/components/ui/input";
import { useRouter } from "@/i18n/navigation";

/** The search box above the saved testimonies; submitting writes `?q=` and the page filters on the server. */
export function SavedSearch({ initial }: { initial: string }) {
  const t = useTranslations("account.savedPage");
  const router = useRouter();
  const [text, setText] = useState(initial);

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const q = text.trim();
        router.push(q ? { pathname: "/account/saved", query: { q } } : "/account/saved", { scroll: false });
      }}
    >
      <Input
        size="sm"
        type="search"
        name="q"
        value={text}
        maxLength={100}
        onChange={(event) => setText(event.target.value)}
        placeholder={t("search")}
        aria-label={t("search")}
        endIcon="search"
      />
    </form>
  );
}

/** Trash button on a saved card: removes it from the saved list (optimistically gone after the refresh). */
export function RemoveSaved({
  testimonyId,
  action,
}: {
  testimonyId: string;
  action: (id: string) => Promise<{ ok: boolean; message?: string }>;
}) {
  const t = useTranslations("account.savedPage");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-label={t("remove")}
      title={t("remove")}
      onClick={() =>
        startTransition(async () => {
          const result = await action(testimonyId);
          if (result.ok) {
            toast.success(t("removed"));
            router.refresh();
          } else if (result.message) toast.error(result.message);
        })
      }
      className="absolute end-4 bottom-4 z-20 flex size-8 items-center justify-center rounded-md text-subtle-foreground outline-none hover:bg-destructive-subtle hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
    >
      <Icon name="delete" size={16} />
    </button>
  );
}
