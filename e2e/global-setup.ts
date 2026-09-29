import { rm } from "node:fs/promises";

import { sql } from "./helpers";

/**
 * Each run starts with fresh rate-limit windows and an empty mailbox. The
 * suite registers several accounts from one IP, which the real limits would
 * (correctly) throttle.
 */
export default async function globalSetup() {
  await sql(`DELETE FROM throttle_window`);
  await rm(".test-mailbox", { recursive: true, force: true });
}
