import {
  ensureDatabaseReady,
  jsonError,
  jsonOk,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { isAdminRole } from "@/lib/rbac";

export const dynamic = "force-dynamic";

/**
 * جلب متاجر المستخدم الحالي لاستخدامها في لوحة البائع (/vendor/dashboard):
 * - يقتصر البائع أو العميل على متاجره فقط (ownerId === session.userId).
 * - لا يُرجع ملاحظات الإدارة الداخلية أو قائمة التحقق السرية.
 * - يستطيع المدير (ADMIN / SUPER_ADMIN) رؤية المتاجر لأغراض المعاينة والدعم.
 */
export async function GET(request: Request) {
  const auth = await requireRole(request, [
    "CUSTOMER",
    "VENDOR",
    "ADMIN",
    "SUPER_ADMIN",
  ]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const isAdmin = isAdminRole(auth.session.role);

  try {
    const prisma = getPrismaClient();
    const stores = await prisma.store.findMany({
      where: isAdmin ? undefined : { ownerId: auth.session.userId },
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
        isDemo: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            products: true,
            orderItems: true,
          },
        },
      },
    });

    return jsonOk({
      stores: stores.map((store) => ({
        id: store.id,
        referenceCode: store.referenceCode,
        slug: store.slug,
        name: store.name,
        kind: store.kind,
        status: store.status,
        city: store.city,
        region: store.region,
        primaryCategorySlug: store.primaryCategorySlug,
        isDemo: store.isDemo,
        createdAt: store.createdAt,
        updatedAt: store.updatedAt,
        productsCount: store._count.products,
        orderItemsCount: store._count.orderItems,
      })),
      total: stores.length,
    });
  } catch (error) {
    console.error("GET /api/vendor/stores error:", error);
    return jsonError("تعذر قراءة بيانات المتاجر الخاصة بك.", 500, "INTERNAL_ERROR");
  }
}
