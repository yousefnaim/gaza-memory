import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { TESTIMONY_SEED } from "./seed-testimonies";

/** `npm run db:seed` — idempotent: upserts the demo testimonies by id. */
async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    for (const row of TESTIMONY_SEED) {
      await db.testimony.upsert({ where: { id: row.id }, create: row, update: row });
    }
    console.log(`Seeded ${TESTIMONY_SEED.length} testimonies.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
