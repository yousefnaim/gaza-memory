import Image from "next/image";
import { useNow, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

const CONTACT_EMAIL = "contact@gaza-memory.org";

const SOCIAL = [
  { key: "facebook", label: "Facebook", src: "/home/icons/facebook.svg", width: 10, height: 20 },
  { key: "x", label: "X", src: "/home/icons/twitter.svg", width: 22, height: 18 },
  { key: "linkedin", label: "LinkedIn", src: "/home/icons/linkedin.svg", width: 24, height: 24 },
  { key: "instagram", label: "Instagram", src: "/home/icons/instagram.svg", width: 22, height: 22 },
] as const;

const COLUMNS = [
  {
    title: "pages",
    links: [
      { key: "testimonies", href: "/testimonies" },
      { key: "share", href: "/share" },
      { key: "myStories", href: "/my-stories" },
    ],
  },
  {
    title: "platform",
    links: [
      { key: "about", href: "/about" },
      { key: "contact", href: "/contact" },
      { key: "privacy", href: "/privacy" },
    ],
  },
] as const;

const linkClass =
  "py-[3px] text-[12.48px] leading-[18.72px] text-footer-foreground/70 outline-none hover:text-footer-foreground focus-visible:text-footer-foreground focus-visible:underline";
const headingClass = "text-[11.52px] leading-[17.28px] font-bold tracking-[0.576px] text-footer-foreground";

/**
 * Figma "Footer" (node 55:7075): near-black band, brand column plus three
 * link columns on a 4×275 grid (1184 wide), then copyright and legal links.
 * The social accounts aren't set up yet, so the icons aren't links.
 */
export function SiteFooter() {
  const t = useTranslations("footer");
  const tApp = useTranslations("app");
  const year = useNow().getFullYear();

  return (
    <footer className="bg-footer px-6 pt-12 pb-12 text-footer-foreground">
      <div className="mx-auto grid w-full max-w-[1184px] gap-7 sm:grid-cols-2 lg:h-[159px] lg:grid-cols-4">
        <div className="flex flex-col items-start justify-center">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Image
              src="/brand/logo.jpg"
              alt=""
              width={62}
              height={57}
              className="rounded-[5px] object-cover opacity-80"
            />
            <span className="flex flex-col items-start">
              <span className="font-brand text-base leading-6 font-bold">{tApp("name")}</span>
              <span className="text-[9.92px] leading-[14.88px]">{tApp("shortTagline")}</span>
            </span>
          </Link>
          <p className="w-[275px] max-w-full pt-2.5 pb-4 text-center text-[11.68px] leading-[21px] text-footer-foreground/90">
            {t("tagline")}
          </p>
          <ul aria-label={t("social")} className="flex w-[250px] items-center justify-center gap-[19px]">
            {SOCIAL.map((network) => (
              <li key={network.key}>
                <Image src={network.src} alt={network.label} width={network.width} height={network.height} />
              </li>
            ))}
          </ul>
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={t(column.title)} className="flex flex-col items-end pt-[17.5px]">
            <h2 className={headingClass}>{t(column.title)}</h2>
            <ul className="flex flex-col items-end pt-3">
              {column.links.map((link) => (
                <li key={link.key}>
                  <Link href={link.href} className={`block ${linkClass}`}>
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="flex flex-col items-end pt-[37.5px]">
          <h2 className={headingClass}>{t("contactUs")}</h2>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            dir="ltr"
            className="mt-3 text-[12px] leading-[18px] text-footer-foreground/70 outline-none hover:text-footer-foreground focus-visible:underline"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>

      <div className="mx-auto mt-6 flex w-full max-w-[1184px] flex-col items-center gap-3 pt-5 text-[11.2px] leading-[16.8px] text-footer-foreground/70 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/terms" className="outline-none hover:text-footer-foreground focus-visible:underline">
            {t("terms")}
          </Link>
          <Link href="/privacy" className="outline-none hover:text-footer-foreground focus-visible:underline">
            {t("privacy")}
          </Link>
        </div>
        <p>{t("rights", { year: String(year) })}</p>
      </div>
    </footer>
  );
}
