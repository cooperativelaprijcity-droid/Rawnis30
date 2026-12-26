import {
  ensureDatabaseReady,
  jsonError,
  jsonOk,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireRole(request, ["ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  try {
    const prisma = getPrismaClient();
    const [storeGroups, orderGroups, totalProducts, recentAuditLogs] =
      await Promise.all([
        prisma.store.groupBy({
          by: ["status"],
          _count: { _all: true },
        }),
        prisma.order.groupBy({
          by: ["status"],
          _count: { _all: true },
        }),
        prisma.product.count(),
        prisma.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 20,
          select: {
            id: true,
            actorLabel: true,
            action: true,
            entityType: true,
            entityId: true,
            fromStatus: true,
            toStatus: true,
            note: true,
            createdAt: true,
          },
        }),
      ]);

    const storesByStatus = Object.fromEntries(
      storeGroups.map((group) => [group.status, group._count._all])
    );
    const ordersByStatus = Object.fromEntries(
      orderGroups.map((group) => [group.status, group._count._all])
    );

    return jsonOk({
      storesByStatus,
      ordersByStatus,
      totalProducts,
      recentAuditLogs,
    });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return jsonError(
      "تعذر قراءة ملخص لوحة الإدارة.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
