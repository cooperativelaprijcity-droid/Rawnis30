import {
  ensureDatabaseReady,
  jsonError,
  jsonForbidden,
  jsonNotFound,
  jsonOk,
  requireSession,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { canAccessOrder } from "@/lib/rbac";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession(request);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const { id } = await context.params;

  try {
    const prisma = getPrismaClient();
    const order = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        orderNumber: true,
        customerId: true,
        customerName: true,
        customerPhone: true,
        shippingCity: true,
        shippingAddr: true,
        customerNotes: true,
        subtotalMad: true,
        shippingMad: true,
        totalMad: true,
        paymentMethod: true,
        status: true,
        confirmedAt: true,
        shippedAt: true,
        deliveredAt: true,
        cancelledAt: true,
        createdAt: true,
        updatedAt: true,
        items: {
          select: {
            id: true,
            productId: true,
            storeId: true,
            productTitle: true,
            unitLabel: true,
            unitPriceMad: true,
            quantity: true,
            lineTotalMad: true,
          },
        },
      },
    });

    if (!order) {
      return jsonNotFound("الطلب غير موجود.");
    }

    if (!canAccessOrder(auth.session, order.customerId)) {
      return jsonForbidden("لا يمكنك عرض طلب لا يخص حسابك.");
    }

    return jsonOk({
      order: {
        ...order,
        subtotalMad: Number(order.subtotalMad),
        shippingMad: Number(order.shippingMad),
        totalMad: Number(order.totalMad),
        items: order.items.map((item) => ({
          ...item,
          unitPriceMad: Number(item.unitPriceMad),
          lineTotalMad: Number(item.lineTotalMad),
        })),
      },
    });
  } catch (error) {
    console.error("GET /api/orders/[id] error:", error);
    return jsonError("تعذر قراءة تفاصيل الطلب.", 500, "INTERNAL_ERROR");
  }
}
