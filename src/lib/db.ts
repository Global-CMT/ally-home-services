import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | null };

/** Only instantiate Prisma when DATABASE_URL is set (avoids "Environment variable not found" when .env is missing). */
function createPrisma(): PrismaClient | null {
  if (!process.env.DATABASE_URL) return null;
  if (globalForPrisma.prisma) return globalForPrisma.prisma;
  globalForPrisma.prisma = new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });
  return globalForPrisma.prisma;
}

export const prisma: PrismaClient | null = createPrisma();

/** Use in API routes / server components that need DB. Throws with a clear message if DATABASE_URL is not set. */
export function getPrisma(): PrismaClient {
  if (!prisma) throw new Error("Database not configured. Set DATABASE_URL in .env and restart the dev server.");
  return prisma;
}
