import { expect, test } from "@playwright/test";

/*
 * Every guest auth screen renders in both languages with no horizontal
 * scroll, correct direction, and the Figma card widths. Runs on the desktop
 * (1728) and mobile (390) projects.
 */

const screens = ["/login", "/register", "/register/witness", "/register/journalist", "/forgot-password"];

for (const locale of ["ar", "en"] as const) {
  for (const screen of screens) {
    test(`${locale}${screen}`, async ({ page }, info) => {
      await page.goto(`/${locale}${screen}`);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");

      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);

      const card = await page.locator("h1").evaluate((h1) => h1.closest(".rounded-2xl")!.getBoundingClientRect().width);
      const mobile = info.project.name === "mobile";
      const wide = screen === "/register/journalist";
      if (mobile) expect(Math.round(card)).toBe(338);
      else expect(Math.round(card)).toBe(wide ? 735 : 569);

      await page.screenshot({
        path: `test-results/screens/${info.project.name}-${locale}${screen.replaceAll("/", "_")}.png`,
      });
    });
  }
}
