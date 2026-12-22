import { PrismaMssql } from "@prisma/adapter-mssql";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  const user = process.env.DB_USER?.trim();
  const password = process.env.DB_PASSWORD;

  if (!user || !password) {
    throw new Error("DB_USER эсвэл DB_PASSWORD тохируулаагүй байна.");
  }

  const adapter = new PrismaMssql(
    {
      server: "192.168.35.90",
      port: 1433,
      database: "CustomerRawDataDB",
      user,
      password,
      options: {
        encrypt: true,
        trustServerCertificate: true,
      },
    },
    { schema: "core" },
  );

  return new PrismaClient({ adapter, log: ["warn", "error"] });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
