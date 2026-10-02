import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// Figma "بطاقات المشاركة" (nodes 55:6482 / 192:3082), in reading order.
const SHARE_TYPES = [
  { key: "text", icon: "file-text", tile: "bg-secondary", image: "/home/share/text.jpg" },
  { key: "voice", icon: "mic", tile: "bg-destructive-subtle", image: "/home/share/voice.jpg" },
  { key: "image", icon: "image", tile: "bg-info-subtle", image: "/home/share/image.jpg" },
  { key: "video", icon: "video", tile: "bg-warning-subtle", image: "/home/share/video.png" },
] as const;

type ShareTypeCardsProps = {
  /** Grid columns and gap. */
  className: string;
  /** Card corner radius: 16px on the home page, 24px on the about page. */
  radius: "rounded-lg" | "rounded-2xl";
  /** Image `sizes` for the card width at each breakpoint. */
  sizes: string;
};

/** The four share-type cards (410px tall): icon tile, title and blurb, photo and "ابدأ الآن". */
export function ShareTypeCards({ className, radius, sizes }: ShareTypeCardsProps) {
  const t = useTranslations("shareTypes");

  return (
    <div className={cn("grid", className)}>
      {SHARE_TYPES.map((type) => (
        <Link
          key={type.key}
          href={{ pathname: "/share", query: { type: type.key } }}
          className={cn(
            "group flex h-[410px] flex-col items-center justify-between overflow-hidden border border-muted/70 bg-card px-3 pt-[18px] pb-3 shadow-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            radius,
          )}
        >
          <span className={`flex size-12 items-center justify-center rounded-full ${type.tile}`}>
            <Image src={`/home/icons/${type.icon}.svg`} alt="" width={23} height={23} />
          </span>
          <span className="flex w-full flex-col items-center gap-1.5 text-center">
            <span className="text-base font-bold text-card-heading">{t(`${type.key}.title`)}</span>
            <span className="text-xs-2 text-subtle-foreground">{t(`${type.key}.description`)}</span>
          </span>
          <span className="flex h-[200px] w-full flex-col overflow-hidden rounded-md">
            <span className="relative h-[156px] w-full">
              <Image
                src={type.image}
                alt=""
                fill
                sizes={sizes}
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </span>
            <span className="flex h-[62px] items-center justify-between bg-card px-3.5">
              <span className="text-xs-1 leading-[19.5px] font-bold text-primary">{t("start")}</span>
              <Image src="/home/icons/arrow-left-16.svg" alt="" width={16} height={16} className="ltr:-scale-x-100" />
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
