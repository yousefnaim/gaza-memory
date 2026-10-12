"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";

import { usePathname, useRouter } from "@/i18n/navigation";

import { toggleBookmark } from "../actions";

type SourceActionsProps = {
  testimonyId: string;
  title: string;
  signedIn: boolean;
  saved: boolean;
};

/**
 * The two buttons at the bottom of the source card (Figma "AppButton", nodes
 * 252:8753 / 252:8759): a solid "حفظ الشهادة" (16px radius, 44px) that saves
 * for signed-in viewers and sends guests to sign in, and a ghost "مشاركة"
 * that opens the share sheet or copies the link.
 */
export function SourceActions({ testimonyId, title, signedIn, saved }: SourceActionsProps) {
  const t = useTranslations("testimonies.source");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(saved, (_, value: boolean) => value);

  function save() {
    if (!signedIn) {
      router.push({ pathname: "/login", query: { next: pathname } });
      return;
    }
    startTransition(async () => {
      setOptimistic(!optimistic);
      const result = await toggleBookmark(testimonyId);
      if (!result.ok) toast.error(result.message);
    });
  }

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success(t("linkCopied"));
      }
    } catch (error) {
      // Closing the share sheet is not an error.
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error(t("shareFailed"));
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={save}
        aria-pressed={optimistic}
        aria-busy={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-solid-action px-[18px] py-2 text-xs-1 leading-[19.5px] font-semibold text-primary-foreground outline-none hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Image src="/testimonies/video/source-bookmark.svg" alt="" width={11} height={15} />
        {optimistic ? t("saved") : t("save")}
      </button>
      <button
        type="button"
        onClick={share}
        className="flex h-[42px] w-full items-center justify-center gap-2 rounded-lg px-[18px] py-2 text-xs-1 leading-[19.5px] font-semibold text-primary outline-none hover:bg-tag-subtle focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Image src="/testimonies/video/source-share.svg" alt="" width={13} height={15} />
        {t("share")}
      </button>
    </>
  );
}
