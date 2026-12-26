import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";

/**
 * سكريبت لمرة واحدة لإنشاء أو ترقية أول حساب مدير عام (SUPER_ADMIN).
 * لا يحفظ أي كلمة مرور أو بريد إلكتروني داخل الكود — يقرأها من متغيرات البيئة فقط:
 *   ADMIN_NAME="..."
 *   ADMIN_EMAIL="..."
 *   ADMIN_PASSWORD="..." (8 أحرف على الأقل — ويُستحسن 12+ حرفاً)
 *
 * التشغيل:
 *   npm run db:bootstrap-admin
 */
async function main() {
  const name = process.env.ADMIN_NAME?.trim() || "Rawnis30 Founder";
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !email.includes("@")) {
    throw new Error("ADMIN_EMAIL مطلوب ويجب أن يكون بريداً إلكترونياً صالحاً.");
  }
  if (!password || password.length < 8) {
    throw new Error("ADMIN_PASSWORD مطلوب ويجب أن لا يقل عن 8 أحرف.");
  }

  const prisma = new PrismaClient();
  try {
    const passwordHash = hashPassword(password);
    const admin = await prisma.user.upsert({
      where: { email },
      update: {
        name,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      },
      create: {
        name,
        email,
        passwordHash,
        role: "SUPER_ADMIN",
        locale: "ar",
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    console.log(
      `Bootstrap complete: ${admin.role} ready (${admin.email}, id=${admin.id}).`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Bootstrap admin failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
