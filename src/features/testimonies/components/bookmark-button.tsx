"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";

import { usePathname, useRouter } from "@/i18n/navigation";

import { toggleBookmark } from "../actions";

type BookmarkButtonProps = {
  testimonyId: string;
  signedIn: boolean;
  saved: boolean;
  /** Where a guest returns to after signing in. */
  next?: string;
  className?: string;
};

/**
 * Bookmark disc on a testimony photo (Figma nodes 203:9501 / 203:9529): 28px
 * white/90 circle. Signed-in viewers save or un-save (optimistically); guests
 * go to sign in and come back.
 */
export function BookmarkButton({ testimonyId, signedIn, saved, next, className }: BookmarkButtonProps) {
  const t = useTranslations("testimonies");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(saved, (_, value: boolean) => value);

  function onClick() {
    if (!signedIn) {
      router.push({ pathname: "/login", query: { next: next ?? pathname } });
      return;
    }
    startTransition(async () => {
      setOptimistic(!optimistic);
      const result = await toggleBookmark(testimonyId);
      if (!result.ok) toast.error(result.message);
    });
  }

  return (
    <button
      type="button"
      aria-pressed={optimistic}
      aria-busy={pending}
      aria-label={optimistic ? t("saved") : t("save")}
      onClick={onClick}
      className={`absolute end-2 top-2 z-10 flex size-7 items-center justify-center rounded-full bg-card/90 outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/50 ${className ?? ""}`}
    >
      <Image
        src={optimistic ? "/map/icons/bookmark-filled.svg" : "/map/icons/bookmark.svg"}
        alt=""
        width={12}
        height={12}
      />
    </button>
  );
}
