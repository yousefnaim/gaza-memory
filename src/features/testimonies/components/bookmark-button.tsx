"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { useRouter } from "@/i18n/navigation";

/**
 * Figma bookmark disc on a testimony photo (nodes 203:9501 / 203:9529).
 * Saving isn't stored yet, so this only toggles locally; guests go to sign in.
 */
export function BookmarkButton({ signedIn }: { signedIn: boolean }) {
  const t = useTranslations("testimonies");
  const router = useRouter();
  const [saved, setSaved] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? t("saved") : t("save")}
      onClick={() => (signedIn ? setSaved((s) => !s) : router.push({ pathname: "/login", query: { next: "/map" } }))}
      className="absolute end-2 top-2 z-10 flex size-7 items-center justify-center rounded-full bg-card/90 outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Image src={saved ? "/map/icons/bookmark-filled.svg" : "/map/icons/bookmark.svg"} alt="" width={12} height={12} />
    </button>
  );
}
