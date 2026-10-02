import Image from "next/image";
import { useTranslations } from "next-intl";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

/** Glass button on photos (Figma "button", node 110:11303): white/10 fill, white/80 hairline. */
const glassButton =
  "w-48 rounded-lg border-primary-foreground/80 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground";

/** "إضافة شهادة" + "اكتشف شهادات" (Figma nodes 119:11690 / 198:3690 / 201:7495). */
export function TestimonyActions() {
  const t = useTranslations("actions");
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button asChild className="w-48 rounded-lg">
        <Link href="/share">
          {/* Figma keeps the paper plane pointing right in both directions. */}
          <Icon name="send" className="rtl:scale-x-100" />
          {t("add")}
        </Link>
      </Button>
      <Button asChild variant="ghost" className={glassButton}>
        <Link href="/testimonies">
          <Icon name="video" />
          {t("explore")}
        </Link>
      </Button>
    </div>
  );
}

/**
 * Figma "Section - BottomCTABanner" (nodes 198:3605 / 201:7487): city photo at
 * 15% under a deep-green gradient, a title, a line of copy and the two calls
 * to action.
 */
export function CtaBanner({ title, body }: { title: string; body: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-cta px-4 py-16 lg:px-48">
      <div aria-hidden className="absolute inset-0 -z-10 opacity-15">
        <Image src="/home/cta.jpg" alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-subtle-foreground mix-blend-multiply" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-cta-gradient opacity-90" />
      <div className="mx-auto flex max-w-[896px] flex-col items-center gap-4 px-4 text-center">
        <h2 className="text-display-2xl font-bold text-primary-foreground lg:text-display-3xl">{title}</h2>
        <p className="max-w-[672px] text-xs-1 leading-[19.5px] whitespace-pre-line text-cta-muted">{body}</p>
        <div className="pt-4">
          <TestimonyActions />
        </div>
      </div>
    </section>
  );
}
