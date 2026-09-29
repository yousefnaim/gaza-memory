import { expect, test } from "@playwright/test";

import { clearMailbox, email, hydrated, login, otpFor, registerWitness, sql, typeOtp } from "./helpers";

/*
 * Critical auth flows, end to end (desktop, Arabic). Runs against the Neon
 * "test" branch; each run uses fresh @e2e.test emails.
 */

test.describe.configure({ mode: "serial" });

const witness = email("witness");
const journalist = email("journalist");
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");

test("witness: sign up → OTP (resend cooldown) → welcome → signed in", async ({ page }) => {
  await registerWitness(page, witness);

  // Resend is locked by the 60 s countdown right after sign-up.
  await expect(page.getByRole("button", { name: "إعادة إرسال الرمز" })).toBeDisabled();
  await expect(page.locator("span.tabular")).toHaveText(/00:(5\d|60)/);

  await typeOtp(page, await otpFor(witness, "email-verification"));
  await expect(page).toHaveURL(/\/ar\/welcome$/);
  await expect(page.getByRole("heading", { name: "تم بنجاح" })).toBeVisible();
  await expect(page.getByRole("banner")).toContainText("أم خالد");

  const [user] = await sql<{ role: string; termsVersion: string }>(
    `SELECT role, "termsVersion" FROM "user" WHERE email = $1`,
    [witness],
  );
  expect(user).toMatchObject({ role: "WITNESS", termsVersion: expect.any(String) });
});

test("sign-up form never puts credentials in the URL, even before hydration", async ({ page }) => {
  await page.goto("/ar/login");
  // Submit immediately, without waiting for hydration.
  await page.locator("#email").fill(witness);
  await page.locator("#password").fill("Wrong2026pass");
  await page.locator("button[form=login-form]").click();
  await page.waitForLoadState("networkidle");
  expect(page.url()).not.toContain("password");
  expect(page.url()).not.toContain(encodeURIComponent(witness));
});

test("wrong OTP five times locks the code", async ({ page }) => {
  const who = email("locked");
  await registerWitness(page, who);
  const real = await otpFor(who, "email-verification");
  const wrong = real === "000000" ? "111111" : "000000";
  for (let attempt = 1; attempt <= 5; attempt++) {
    await typeOtp(page, wrong);
    await expect(page.locator("#otp-error")).toHaveText("الرمز غير صحيح.");
    await page.locator("input[name=otp]").click();
    await page.keyboard.press("Control+A");
    await page.keyboard.press("Backspace");
  }
  await typeOtp(page, real);
  await expect(page.locator("#otp-error")).toHaveText(/محاولات خاطئة كثيرة|الرمز غير صحيح/);
  await expect(page).toHaveURL(/verify-email/);
});

test("unverified account signing in is sent to OTP verification", async ({ page }) => {
  const who = email("unverified");
  await registerWitness(page, who);
  await clearMailbox(who);
  await page.context().clearCookies();

  await login(page, who, "Gaza2026pass");
  await expect(page).toHaveURL(/\/ar\/verify-email$/);
  await typeOtp(page, await otpFor(who, "email-verification"));
  await expect(page).toHaveURL(/\/ar\/welcome$/);
});

test("remember me controls cookie persistence", async ({ browser }) => {
  for (const rememberMe of [true, false]) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await login(page, witness, "Gaza2026pass", rememberMe);
    await expect(page).toHaveURL(/\/ar$/);
    const cookie = (await context.cookies()).find((c) => c.name.endsWith("session_token"));
    expect(cookie?.httpOnly).toBe(true);
    if (rememberMe) expect(cookie!.expires).toBeGreaterThan(Date.now() / 1000 + 29 * 24 * 3600);
    else expect(cookie!.expires).toBe(-1); // browser-session cookie
    await context.close();
  }
});

test("forgot → OTP → new password; old sessions revoked, old password dead", async ({ browser }) => {
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await login(otherPage, witness, "Gaza2026pass");
  await expect(otherPage).toHaveURL(/\/ar$/);

  const context = await browser.newContext();
  const page = await context.newPage();
  await clearMailbox(witness);
  await page.goto("/ar/forgot-password");
  await hydrated(page);
  await page.locator("#email").fill(witness);
  await page.locator("button[form=forgot-form]").click();
  await expect(page).toHaveURL(/\/ar\/forgot-password\/verify$/);
  await typeOtp(page, await otpFor(witness, "forget-password"));
  await expect(page).toHaveURL(/\/ar\/reset-password$/);

  await page.locator("#password").fill("Brand2026new");
  await page.locator("#confirmPassword").fill("Brand2026new");
  await page.locator("button[form=reset-form]").click();
  await expect(page).toHaveURL(/\/ar\/welcome\?reason=reset$/);

  // The grant can't be reused.
  await page.goto("/ar/reset-password");
  await expect(page).toHaveURL(/\/ar\/forgot-password$/);

  // The other device was signed out.
  await otherPage.reload();
  await expect(otherPage.getByRole("banner")).toContainText("تسجيل الدخول");

  await login(page, witness, "Gaza2026pass");
  await expect(page.locator("[data-sonner-toast]")).toContainText("غير صحيحة");
  await login(page, witness, "Brand2026new");
  await expect(page).toHaveURL(/\/ar$/);
  await other.close();
  await context.close();
});

test("unknown email on forgot-password looks identical", async ({ page }) => {
  await page.goto("/ar/forgot-password");
  await hydrated(page);
  await page.locator("#email").fill(email("nobody"));
  await page.locator("button[form=forgot-form]").click();
  await expect(page).toHaveURL(/\/ar\/forgot-password\/verify$/);
});

test("journalist: sign up with credential → pending → rejected → resubmit", async ({ page }) => {
  await page.goto("/ar/register/journalist");
  await hydrated(page);
  await page.locator("#name").fill("أحمد الصحفي");
  await page.locator("#email").fill(journalist);
  await page.locator("#phone").fill("+970 59 123 4567");
  await page.locator("#password").fill("Press2026card");
  await page.locator("#affiliation").click();
  await page.getByRole("option", { name: "صحفي مستقل" }).click();
  await page.locator("#specialty").click();
  await page.getByRole("option", { name: "مراسل ميداني" }).click();
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "press card.pdf", mimeType: "application/pdf", buffer: PDF });
  await expect(page.getByRole("button", { name: "تغيير الملف" })).toBeVisible();
  await page.locator("#terms").click();
  await page.locator("button[form=journalist-form]").click();

  await expect(page).toHaveURL(/\/ar\/verify-email$/);
  await typeOtp(page, await otpFor(journalist, "email-verification"));
  await expect(page).toHaveURL(/\/ar\/welcome$/);
  await expect(page.getByText("قيد المراجعة", { exact: false })).toBeVisible();

  await page.goto("/ar/account/application");
  await expect(page.getByText("قيد المراجعة").first()).toBeVisible();

  // Stand-in for the admin decision.
  await sql(
    `UPDATE journalist_profile SET status = 'REJECTED', "rejectionReason" = 'صورة غير واضحة'
     WHERE "userId" = (SELECT id FROM "user" WHERE email = $1)`,
    [journalist],
  );
  await page.reload();
  await expect(page.getByText("صورة غير واضحة")).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({
    name: "clear.png",
    mimeType: "image/png",
    buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]),
  });
  await expect(page.getByRole("button", { name: "تغيير الملف" })).toBeVisible();
  await page.locator("button[form=journalist-form]").click();
  await expect(page.locator("[data-sonner-toast]")).toContainText("أُعيد إرسال طلبك");
  await expect(page.getByText("قيد المراجعة").first()).toBeVisible();
});

test("onboarding: a signed-in account without a role must pick one first", async ({ page }) => {
  // Same state a new Google account is in: verified, no role yet.
  const who = email("google");
  await registerWitness(page, who);
  await typeOtp(page, await otpFor(who, "email-verification"));
  await expect(page).toHaveURL(/welcome/);
  await sql(`UPDATE "user" SET role = NULL, "termsAcceptedAt" = NULL, "termsVersion" = NULL WHERE email = $1`, [who]);

  await page.goto("/ar/login");
  await expect(page).toHaveURL(/\/ar\/onboarding$/);
  await hydrated(page);
  await page.getByRole("radio", { name: /شاهد/ }).click();
  await page.locator("#terms").click();
  await page.getByRole("button", { name: "متابعة" }).click();
  await expect(page).toHaveURL(/\/ar\/welcome$/);
  const [user] = await sql<{ role: string; terms: boolean }>(
    `SELECT role, "termsAcceptedAt" IS NOT NULL AS terms FROM "user" WHERE email = $1`,
    [who],
  );
  expect(user).toEqual({ role: "WITNESS", terms: true });
});

test("Better Auth credential endpoints are closed over HTTP", async ({ request }) => {
  for (const path of ["/sign-up/email", "/sign-in/email", "/email-otp/reset-password", "/update-user"]) {
    const response = await request.post(`/api/auth${path}`, {
      data: { email: "a@b.co", password: "x", role: "ADMIN" },
    });
    expect(response.status(), path).toBe(404);
  }
});
