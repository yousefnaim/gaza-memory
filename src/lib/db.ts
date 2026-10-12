import "server-only";

import { statSync } from "node:fs";
import { join } from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";
import { serverEnv } from "@/lib/env";

function createClient() {
  const adapter = new PrismaPg({ connectionString: serverEnv().DATABASE_URL });
  return new PrismaClient({ adapter });
}

// Reuse one client across hot reloads in development instead of opening a pool per edit.
// The cache is keyed on the schema file's mtime, so after `prisma generate` the next reload builds a fresh
// client instead of keeping one that doesn't know the new models and columns.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient; prismaSchemaKey?: string };

function schemaKey() {
  if (process.env.NODE_ENV === "production") return "";
  try {
    return String(statSync(join(process.cwd(), "prisma", "schema.prisma")).mtimeMs);
  } catch {
    return "";
  }
}

const key = schemaKey();
if (globalForPrisma.prisma && globalForPrisma.prismaSchemaKey !== key) {
  void globalForPrisma.prisma.$disconnect().catch(() => undefined);
  globalForPrisma.prisma = undefined;
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
  globalForPrisma.prismaSchemaKey = key;
}
