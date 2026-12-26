import {
  ensureDatabaseReady,
  jsonError,
  jsonOk,
  requireSession,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { isAdminRole } from "@/lib/rbac";

export const dynamic = "force-dynamic";

/**
 * جلب متاجر/طلبات انضمام المستخدم المسجّل حالياً (مع عزل كامل بالملكية).
 * تتيح لواجهة /vendor/dashboard معرفة storeId وحالة الاعتماد حتى قبل إضافة أول منتج.
 */
export async function GET(request: Request) {
  const auth = await requireSession(request);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const url = new URL(request.url);
  const mineOnly = url.searchParams.get("mine") === "1";
  const isAdmin = isAdminRole(auth.session.role);

  try {
    const prisma = getPrismaClient();
    const stores = await prisma.store.findMany({
      where:
        !isAdmin || mineOnly ? { ownerId: auth.session.userId } : undefined,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        referenceCode: true,
        slug: true,
        name: true,
        kind: true,
        status: true,
        city: true,
        region: true,
        primaryCategorySlug: true,
        productCountEstimate: true,
        adminNotes: true,
        verifiedAt: true,
        isDemo: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { products: true },
        },
      },
    });

    return jsonOk({ stores, total: stores.length });
  } catch (error) {
    console.error("GET /api/vendor/stores error:", error);
    return jsonError("تعذر قراءة بيانات المتجر.", 500, "INTERNAL_ERROR");
  }
}
