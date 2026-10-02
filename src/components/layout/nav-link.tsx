"use client";

import { Link, usePathname } from "@/i18n/navigation";

/** Header nav item; the current page is bold brand green (Figma header on "الرئيسية", node 106:11270). */
export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`outline-none hover:text-primary focus-visible:text-primary focus-visible:underline ${active ? "text-xs-1 leading-[19.5px] font-bold text-primary" : "text-sm leading-[21px] text-nav-foreground"}`}
    >
      {children}
    </Link>
  );
}
