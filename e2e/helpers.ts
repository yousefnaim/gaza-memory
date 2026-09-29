import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { expect, type Page } from "@playwright/test";
import { config } from "dotenv";
import { Client } from "pg";

config({ path: ".env.test.local", quiet: true });

export const RUN = Math.random().toString(36).slice(2, 8);
export const email = (name: string) => `${name}.${RUN}@e2e.test`;

/** Latest OTP mailed to `to` (file transport), waiting for it to arrive. */
export async function otpFor(to: string, purpose: "email-verification" | "forget-password", previous?: string) {
  const file = path.join(process.cwd(), ".test-mailbox", `${to}.json`);
  for (let i = 0; i < 60; i++) {
    try {
      const mail = JSON.parse(await readFile(file, "utf8"));
      if (mail.meta?.purpose === purpose && mail.meta.otp && mail.meta.otp !== previous) return mail.meta.otp as string;
    } catch {
      /* not yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`No ${purpose} email for ${to}`);
}

export async function clearMailbox(to: string) {
  await rm(path.join(process.cwd(), ".test-mailbox", `${to}.json`), { force: true });
}

/** Direct SQL on the test branch, for setup that stands in for a future admin UI. */
export async function sql<T = Record<string, unknown>>(text: string, values: unknown[] = []) {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    return (await client.query(text, values)).rows as T[];
  } finally {
    await client.end();
  }
}

/** Waits until the page is idle so React has hydrated the forms. */
export async function hydrated(page: Page) {
  await page.waitForLoadState("networkidle");
}

export async function typeOtp(page: Page, code: string) {
  await page.locator("input[name=otp]").click();
  await page.keyboard.type(code);
}

export async function registerWitness(page: Page, who: string, password = "Gaza2026pass") {
  await page.goto("/ar/register/witness");
  await hydrated(page);
  await page.locator("#name").fill("أم خالد");
  await page.locator("#email").fill(who);
  await page.locator("#password").fill(password);
  await page.locator("#terms").click();
  await page.locator("button[form=register-form]").click();
  await expect(page).toHaveURL(/\/ar\/verify-email$/);
}

export async function login(page: Page, who: string, password: string, rememberMe = true) {
  await page.goto("/ar/login");
  await hydrated(page);
  await page.locator("#email").fill(who);
  await page.locator("#password").fill(password);
  if (!rememberMe) await page.locator("#rememberMe").click();
  await page.locator("button[form=login-form]").click();
}
