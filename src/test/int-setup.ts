import { config } from "dotenv";
import { vi } from "vitest";

// Integration tests run against the Neon "test" branch configured in .env.test.local.
config({ path: ".env.test.local", override: true });
process.env.EMAIL_TRANSPORT = "file";
delete process.env.BLOB_READ_WRITE_TOKEN; // use the local private-storage driver

/* Minimal stand-ins for the Next.js request scope used by the services. */
const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-real-ip": "203.0.113.7", "user-agent": "vitest" }),
  cookies: async () => ({
    get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name)! } : undefined),
    set: (name: string, value: string) => void cookieJar.set(name, value),
    delete: (name: string | { name: string }) => void cookieJar.delete(typeof name === "string" ? name : name.name),
  }),
}));

// Run `after()` work immediately so emails are observable in tests.
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (task: Promise<unknown> | (() => unknown)) => {
    void (typeof task === "function" ? task() : task);
  },
}));

vi.mock("next-intl/server", () => ({
  getLocale: async () => "ar",
  getTranslations: async () => {
    const t = (key: string) => key;
    return Object.assign(t, { has: () => true, rich: t });
  },
}));
