import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * التحقق مما إذا كان رابط قاعدة البيانات مضبوطاً (ليعمل التطبيق بأمان في وضع العرض عند غيابه).
 */
export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && /^postgres(ql)?:\/\//.test(url));
}

/**
 * عميل Prisma موحد (Singleton) لتفادي فتح اتصالات مكررة أثناء التطوير مع Next.js Hot Reload.
 */
export function getPrismaClient(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.prisma;
}
