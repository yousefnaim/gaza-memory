import { defineConfig, devices } from "@playwright/test";
import { config } from "dotenv";

/*
 * End-to-end tests run a separate `next dev` on port 3100 against the Neon
 * "test" branch (.env.test.local), with emails written to .test-mailbox/.
 * Functional flows run on desktop; layout checks run on both viewports.
 */

const env = config({ path: ".env.test.local", quiet: true }).parsed ?? {};
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/global-setup.ts",
  timeout: 120_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL, trace: "retain-on-failure", locale: "ar" },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1728, height: 1117 } },
    },
    {
      name: "mobile",
      testMatch: /layout\.spec\.ts/,
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: `${baseURL}/api/health`,
    timeout: 300_000,
    reuseExistingServer: false,
    env: {
      ...env,
      NEXT_DIST_DIR: ".next-e2e",
      NEXT_PUBLIC_SITE_URL: baseURL,
      EMAIL_TRANSPORT: "file",
      BLOB_READ_WRITE_TOKEN: "",
    },
  },
});
