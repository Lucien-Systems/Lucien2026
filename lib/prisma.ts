import { PrismaClient } from "@prisma/client";
import path from "path";

if (process.env.NODE_ENV === "development" && !process.env.DATABASE_URL) {
  const dbPath = path.join(process.cwd(), "dev.db");
  process.env.DATABASE_URL = `file:${dbPath}`;
}

const globalForPrisma = global as typeof global & {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
