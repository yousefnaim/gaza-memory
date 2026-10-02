import Image from "next/image";

import { TestimonyActions } from "@/components/shared/cta-banner";
import { cn } from "@/lib/utils";

type PageHeroProps = {
  title: string;
  subtitle: string;
  /** Height and corner radius of the photo card (they differ per page in Figma). */
  className: string;
  /** Subtitle color class. */
  subtitleClassName: string;
};

/**
 * Photo hero shared by the home page (Figma node 110:11299, 1654×625, radius
 * 32) and the about page (node 190:2052, 1654×432, radius 16): the Gaza photo
 * under a scrim, title and copy at the start edge, then the two calls to action.
 */
export function PageHero({ title, subtitle, className, subtitleClassName }: PageHeroProps) {
  return (
    <section
      className={cn(
        "relative mx-4 mt-3.5 flex min-h-[520px] items-center overflow-hidden lg:mx-[37px] lg:min-h-0",
        className,
      )}
    >
      <Image
        src="/home/hero.jpg"
        alt=""
        fill
        priority
        sizes="(min-width: 1024px) calc(100vw - 74px), 100vw"
        className="object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-hero-scrim ltr:-scale-x-100" />
      <div className="relative flex w-full max-w-[749px] flex-col items-start gap-10 px-6 py-12 lg:-translate-y-3.5 lg:gap-[59px] lg:ps-[62px] lg:pe-0">
        <div className="flex flex-col items-start gap-2">
          <h1 className="text-display-3xl font-bold text-primary-foreground lg:text-display-5xl lg:whitespace-nowrap">
            {title}
          </h1>
          <p className={`max-w-[677px] text-display-lg ${subtitleClassName}`}>{subtitle}</p>
        </div>
        <TestimonyActions />
      </div>
    </section>
  );
}
