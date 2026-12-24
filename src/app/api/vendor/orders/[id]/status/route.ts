import {
  ensureDatabaseReady,
  jsonConflict,
  jsonError,
  jsonForbidden,
  jsonNotFound,
  jsonOk,
  jsonValidationError,
  parseJsonBody,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { isAdminRole } from "@/lib/rbac";
import { updateVendorOrderStatusSchema } from "@/lib/validation";
import { canTransitionOrderStatus } from "@/modules/orders/status-transitions";

export async function PATCH(
  request: Request,
  context: { params: { id: string } }
) {
  const auth = requireRole(request, ["VENDOR", "ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = updateVendorOrderStatusSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const { status: nextStatus, note } = parsed.data;
  const isAdmin = isAdminRole(auth.session.role);
  const prisma = getPrismaClient();

  try {
    const order = await prisma.order.findUnique({
      where: { id: context.params.id },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        items: {
          select: {
            storeId: true,
            store: { select: { ownerId: true } },
          },
        },
      },
    });

    if (!order) {
      return jsonNotFound("الطلب غير موجود.");
    }

    if (!isAdmin) {
      const ownsAnyItem = order.items.some(
        (item) => item.store.ownerId === auth.session.userId
      );
      if (!ownsAnyItem) {
        return jsonForbidden("لا يمكنك تعديل طلب لا يحتوي منتجات متجرك.");
      }

      // في MVP نمنع بائعاً واحداً من تغيير حالة طلب مشترك مع متاجر أخرى (يُدار من طرف الإدارة).
      const hasOtherVendorItems = order.items.some(
        (item) => item.store.ownerId !== auth.session.userId
      );
      if (hasOtherVendorItems) {
        return jsonConflict(
          "هذا الطلب يحتوي منتجات من عدة متاجر ويتم تحديث حالته عبر الإدارة."
        );
      }
    }

    if (
      !canTransitionOrderStatus({
        role: auth.session.role,
        fromStatus: order.status,
        toStatus: nextStatus,
      })
    ) {
      return jsonError(
        `الانتقال من الحالة ${order.status} إلى ${nextStatus} غير مسموح به لدورك الحالي.`,
        400,
        "INVALID_STATUS_TRANSITION"
      );
    }

    const now = new Date();
    const updated = await prisma.$transaction(async (tx) => {
      const saved = await tx.order.update({
        where: { id: order.id },
        data: {
          status: nextStatus,
          ...(nextStatus === "CONFIRMED" ? { confirmedAt: now } : {}),
          ...(nextStatus === "SHIPPED" ? { shippedAt: now } : {}),
          ...(nextStatus === "DELIVERED" ? { deliveredAt: now } : {}),
          ...(nextStatus === "CANCELLED" ? { cancelledAt: now } : {}),
        },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          confirmedAt: true,
          shippedAt: true,
          deliveredAt: true,
          cancelledAt: true,
          updatedAt: true,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: auth.session.userId,
          actorLabel: auth.session.name,
          action: `تحديث حالة الطلب إلى ${nextStatus}`,
          entityType: "Order",
          entityId: order.id,
          fromStatus: order.status,
          toStatus: nextStatus,
          note:
            note ??
            `تم تحديث حالة الطلب ${order.orderNumber} من ${order.status} إلى ${nextStatus}.`,
        },
      });

      return saved;
    });

    return jsonOk({ order: updated });
  } catch (error) {
    console.error("PATCH /api/vendor/orders/[id]/status error:", error);
    return jsonError("تعذر تحديث حالة الطلب حالياً.", 500, "INTERNAL_ERROR");
  }
}
