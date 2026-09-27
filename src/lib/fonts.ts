import { Noto_Sans, Noto_Sans_Arabic } from "next/font/google";

/** Arabic UI font (Figma: Noto Sans Arabic). */
export const notoSansArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
  display: "swap",
});

/** Latin UI font (Figma typography page: Noto Sans). */
export const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  display: "swap",
});

export const fontVariables = `${notoSansArabic.variable} ${notoSans.variable}`;
