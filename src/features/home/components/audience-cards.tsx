import Image from "next/image";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

type Audience = {
  key: "witness" | "journalist";
  href: string;
  icon: string;
  image: { src: string; width: number; height: number };
  /** Title / lead / body colors (the witness card uses its own muted greens in Figma). */
  tones: [title: string, lead: string, body: string];
  primary: boolean;
  /** How far the photo spills past the card padding (Figma crops nothing). */
  bleed: string;
};

// Figma "user-cards" (node 154:11942); witness first so it sits at the start edge.
const AUDIENCES: Audience[] = [
  {
    key: "witness",
    href: "/share",
    icon: "/home/icons/user.svg",
    image: { src: "/home/witness.png", width: 316, height: 211 },
    tones: ["text-witness-heading", "text-witness-foreground", "text-witness-muted"],
    primary: false,
    bleed: "sm:-my-[22px]",
  },
  {
    key: "journalist",
    href: "/register/journalist",
    icon: "/home/icons/camera.svg",
    image: { src: "/home/journalist.png", width: 209, height: 225 },
    tones: ["text-primary", "text-primary", "text-primary"],
    primary: true,
    bleed: "sm:-my-[38px]",
  },
];

/** Two 714×218 cards, 32px apart: icon disc, copy and a small CTA beside a cut-out photo. */
export function AudienceCards() {
  const t = useTranslations("home.audiences");

  return (
    <section className="mx-auto grid w-full max-w-[1460px] gap-8 px-4 lg:grid-cols-2 xl:px-0">
      {AUDIENCES.map((audience) => (
        <article
          key={audience.key}
          className="flex flex-col-reverse items-center gap-6 rounded-lg border border-muted/70 bg-card px-6 py-7 sm:h-[218px] sm:flex-row sm:justify-between sm:gap-4 lg:px-12"
        >
          <div className="flex w-full items-start gap-3 sm:w-[274px] sm:shrink-0">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary">
              <Image src={audience.icon} alt="" width={26} height={26} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
              <h3 className={`text-display-lg font-bold ${audience.tones[0]}`}>{t(`${audience.key}.title`)}</h3>
              <p className={`max-w-[248px] text-xs-1 leading-[19.5px] ${audience.tones[1]}`}>
                {t(`${audience.key}.lead`)}
              </p>
              <p className={`w-[318px] max-w-[calc(100vw-8rem)] text-xs-1 leading-[19.5px] ${audience.tones[2]}`}>
                {t(`${audience.key}.body`)}
              </p>
              <Link
                href={audience.href}
                className={`inline-flex items-center gap-2 rounded-[6px] border border-primary px-5 py-2.5 text-xs-1 leading-[19.5px] font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${audience.primary ? "bg-primary text-primary-foreground hover:bg-primary-hover" : "bg-card text-primary hover:bg-secondary"}`}
              >
                {t(`${audience.key}.cta`)}
                <Image
                  src={audience.primary ? "/home/icons/arrow-left-14-white.svg" : "/home/icons/arrow-left-14-green.svg"}
                  alt=""
                  width={14}
                  height={14}
                  className="ltr:-scale-x-100"
                />
              </Link>
            </div>
          </div>
          <Image
            src={audience.image.src}
            alt=""
            width={audience.image.width}
            height={audience.image.height}
            sizes={`${audience.image.width}px`}
            className={`shrink-0 ${audience.bleed}`}
          />
        </article>
      ))}
    </section>
  );
}
