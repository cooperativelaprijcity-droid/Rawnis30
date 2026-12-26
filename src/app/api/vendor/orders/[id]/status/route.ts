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
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(request, ["VENDOR", "ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = updateVendorOrderStatusSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const { id } = await context.params;
  const { status: nextStatus, note } = parsed.data;
  const isAdmin = isAdminRole(auth.session.role);
  const prisma = getPrismaClient();

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        items: {
          select: {
            productId: true,
            quantity: true,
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
          "هذا الطلب يحتوي منتجات من عدة متاجر ويتم تحديث حالته عبر الإدارة.",
          "MULTI_VENDOR_ORDER_REQUIRES_ADMIN"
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
      // تحديث مشروط بالحالة الحالية لمنع تكرار العملية (مثل مضاعفة إرجاع المخزون) عند الطلبات المتزامنة.
      const conditionalUpdate = await tx.order.updateMany({
        where: { id: order.id, status: order.status },
        data: {
          status: nextStatus,
          ...(nextStatus === "CONFIRMED" ? { confirmedAt: now } : {}),
          ...(nextStatus === "SHIPPED" ? { shippedAt: now } : {}),
          ...(nextStatus === "DELIVERED" ? { deliveredAt: now } : {}),
          ...(nextStatus === "CANCELLED" ? { cancelledAt: now } : {}),
        },
      });

      if (conditionalUpdate.count === 0) {
        return null;
      }

      // إعادة المخزون تلقائياً عند إلغاء الطلب لتفادي ضياع القطع المحجوزة.
      if (nextStatus === "CANCELLED") {
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }

      const saved = await tx.order.findUniqueOrThrow({
        where: { id: order.id },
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
          action:
            nextStatus === "CANCELLED"
              ? "إلغاء الطلب وإعادة المخزون"
              : `تحديث حالة الطلب إلى ${nextStatus}`,
          entityType: "Order",
          entityId: order.id,
          fromStatus: order.status,
          toStatus: nextStatus,
          note:
            note ??
            (nextStatus === "CANCELLED"
              ? `تم إلغاء الطلب ${order.orderNumber} وإعادة كميات ${order.items.length} عنصر/عناصر إلى المخزون.`
              : `تم تحديث حالة الطلب ${order.orderNumber} من ${order.status} إلى ${nextStatus}.`),
        },
      });

      return saved;
    });

    if (!updated) {
      return jsonConflict(
        "تغيّرت حالة الطلب أثناء المعالجة. أعد تحميل الصفحة وحاول مجدداً.",
        "ORDER_STATUS_CONFLICT"
      );
    }

    return jsonOk({ order: updated });
  } catch (error) {
    console.error("PATCH /api/vendor/orders/[id]/status error:", error);
    return jsonError("تعذر تحديث حالة الطلب حالياً.", 500, "INTERNAL_ERROR");
  }
}
