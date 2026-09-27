import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Migrations need a direct connection: Neon's pooled (PgBouncer) endpoint
    // doesn't support the session-level locks `prisma migrate` takes.
    // The app itself uses the pooled DATABASE_URL (src/lib/db.ts).
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL,
  },
});
