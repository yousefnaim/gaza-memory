import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { RemoveSaved, SavedSearch } from "@/features/account/components/saved-tools";
import { toggleBookmark } from "@/features/testimonies/actions";
import { CatalogCard } from "@/features/testimonies/components/catalog-card";
import { getSavedTestimonies } from "@/features/testimonies/queries";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { requireUser } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/saved">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: "account.meta",
  });
  return { title: t("saved"), robots: { index: false, follow: false } };
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Saved — the testimonies the viewer kept, with a search box and a remove button on each card. */
export default async function SavedPage({ params, searchParams }: PageProps<"/[locale]/account/saved">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const viewer = await requireUser("/account/saved");
  const q = (first((await searchParams).q) ?? "").trim().slice(0, 100);
  const [items, t] = await Promise.all([
    getSavedTestimonies(viewer.id, q || undefined),
    getTranslations("account.savedPage"),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-display-3xl leading-tight font-bold text-foreground">{t("title")}</h1>
        <p className="text-xs-1 leading-5 text-description">{t("subtitle")}</p>
      </header>

      <SavedSearch initial={q} />

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-card-border/70 bg-card py-16 text-center shadow-card">
          <p className="text-base font-bold text-strong-foreground">{q ? t("emptySearch") : t("empty")}</p>
          {!q && (
            <Link href="/testimonies" className="text-xs-1 font-bold text-primary hover:underline">
              {t("browse")}
            </Link>
          )}
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((testimony) => (
            <li key={testimony.id} className="relative">
              <CatalogCard testimony={testimony} signedIn />
              <RemoveSaved testimonyId={testimony.id} action={toggleBookmark} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
