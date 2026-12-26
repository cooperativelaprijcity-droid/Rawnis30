import { SAFE_USER_SELECT } from "@/lib/auth";
import {
  ensureDatabaseReady,
  jsonError,
  jsonOk,
  jsonUnauthorized,
  requireSession,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";

export async function GET(request: Request) {
  const auth = await requireSession(request);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  try {
    const prisma = getPrismaClient();
    const user = await prisma.user.findUnique({
      where: { id: auth.session.userId },
      select: SAFE_USER_SELECT,
    });

    if (!user || !user.isActive) {
      return jsonUnauthorized("الجلسة غير صالحة أو تم تعطيل الحساب.");
    }

    return jsonOk({ user });
  } catch (error) {
    console.error("Auth me error:", error);
    return jsonError("تعذر قراءة بيانات الحساب.", 500, "INTERNAL_ERROR");
  }
}
