import Image from "next/image";
import { useTranslations } from "next-intl";

// Figma "user-cards" (node 190:2668); mission first so it sits at the start edge.
const CARDS = [
  { key: "mission", icon: "/about/icons/target.svg", disc: "bg-mission-icon", title: "text-witness-heading" },
  { key: "vision", icon: "/about/icons/eye.svg", disc: "bg-vision-icon", title: "text-vision-heading" },
] as const;

/** "رسالتنا" and "رؤيتنا": two 714×218 cards, 32px apart. */
export function VisionMission() {
  const t = useTranslations("about");

  return (
    <section className="mx-auto grid w-full max-w-[1460px] gap-8 px-4 lg:grid-cols-2 xl:px-0">
      {CARDS.map((card) => (
        <article
          key={card.key}
          className="flex items-center rounded-lg border border-muted/70 bg-card px-6 py-7 lg:min-h-[218px] lg:px-12"
        >
          <div className="flex items-start gap-3">
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${card.disc}`}>
              <Image src={card.icon} alt="" width={24} height={24} />
            </span>
            <div className="flex flex-col items-start gap-2">
              <h3 className={`text-display-xl font-bold ${card.title}`}>{t(`${card.key}.title`)}</h3>
              <p className="max-w-[541px] text-base text-vision-foreground">{t(`${card.key}.body`)}</p>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

/** Figma "Section - QuoteRibbonBanner" (node 193:3269): full-width deep-green ribbon with a two-line quote. */
export function QuoteRibbon() {
  const t = useTranslations("about.quote");

  return (
    <section className="border-y border-quote-border bg-quote bg-quote-glow bg-no-repeat px-4 py-12 lg:px-48">
      <div className="flex flex-col items-center gap-2 px-4">
        <Image src="/about/icons/ribbon-leaf.svg" alt="" width={48} height={24} />
        <p className="text-center text-display-xl font-bold lg:text-display-2xl">
          <span className="block text-quote-foreground">{t("line1")}</span>
          <span className="block text-quote-accent">{t("line2")}</span>
        </p>
      </div>
    </section>
  );
}
