import Image from "next/image";
import { useTranslations } from "next-intl";

// Figma "Audience Cards" (node 193:3470), in reading order.
const AUDIENCES = [
  { key: "witness", image: "/about/witness.jpg" },
  { key: "journalist", image: "/about/journalist.jpg" },
  { key: "researcher", image: "/about/researcher.jpg" },
  { key: "generations", image: "/about/generations.jpg" },
] as const;

/** Figma "Section - WhoIsThisFor" (node 193:3463): ivory band, "لمن هذه المنصة؟" and four photo cards. */
export function Audiences() {
  const t = useTranslations("about.audiences");

  return (
    <section className="border-t border-filter-border/60 bg-section-ivory px-4 pt-16 pb-16 lg:px-16 lg:pt-[81px] lg:pb-20">
      <div className="mx-auto flex max-w-[1152px] flex-col items-center gap-12 lg:px-6">
        <h2 className="text-center text-display-2xl font-bold text-foreground lg:text-display-3xl">{t("title")}</h2>
        <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((audience) => (
            <article
              key={audience.key}
              className="flex flex-col overflow-hidden rounded-lg border border-filter-border bg-card p-px shadow-xs"
            >
              <div className="relative h-44 w-full">
                <Image
                  src={audience.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 256px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col items-center gap-1 p-4 text-center">
                <h3 className="text-display-lg font-bold text-foreground">{t(`${audience.key}.title`)}</h3>
                <p className="text-xs-1 leading-[19.5px] text-subtle-foreground">{t(`${audience.key}.body`)}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
