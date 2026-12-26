import {
  ensureDatabaseReady,
  jsonError,
  jsonOk,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { ORDER_STATUS_VALUES } from "@/modules/orders/status-transitions";
import type { OrderStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

const ALLOWED_ORDER_STATUSES = new Set<string>(ORDER_STATUS_VALUES);

/**
 * جلب الطلبات لإدارة المنصة (بما فيها الطلبات متعددة المتاجر MULTI_VENDOR).
 */
export async function GET(request: Request) {
  const auth = await requireRole(request, ["ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status")?.trim();
  const searchParam = url.searchParams.get("search")?.trim();

  if (statusParam && !ALLOWED_ORDER_STATUSES.has(statusParam)) {
    return jsonError(
      "قيمة فلتر حالة الطلب غير صالحة.",
      400,
      "INVALID_STATUS_FILTER"
    );
  }

  try {
    const prisma = getPrismaClient();
    const orders = await prisma.order.findMany({
      where: {
        ...(statusParam ? { status: statusParam as OrderStatus } : {}),
        ...(searchParam
          ? {
              OR: [
                { orderNumber: { contains: searchParam, mode: "insensitive" } },
                { customerName: { contains: searchParam, mode: "insensitive" } },
                { customerPhone: { contains: searchParam, mode: "insensitive" } },
                { shippingCity: { contains: searchParam, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentMethod: true,
        customerName: true,
        customerPhone: true,
        shippingCity: true,
        shippingAddr: true,
        customerNotes: true,
        subtotalMad: true,
        shippingMad: true,
        totalMad: true,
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
            store: {
              select: { name: true, slug: true },
            },
          },
        },
      },
    });

    const mapped = orders.map((order) => {
      const uniqueStoreIds = new Set(order.items.map((item) => item.storeId));
      return {
        ...order,
        subtotalMad: Number(order.subtotalMad),
        shippingMad: Number(order.shippingMad),
        totalMad: Number(order.totalMad),
        isMultiVendor: uniqueStoreIds.size > 1,
        storeCount: uniqueStoreIds.size,
        items: order.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          storeId: item.storeId,
          storeName: item.store.name,
          storeSlug: item.store.slug,
          productTitle: item.productTitle,
          unitLabel: item.unitLabel,
          unitPriceMad: Number(item.unitPriceMad),
          quantity: item.quantity,
          lineTotalMad: Number(item.lineTotalMad),
        })),
      };
    });

    return jsonOk({ orders: mapped, total: mapped.length });
  } catch (error) {
    console.error("GET /api/admin/orders error:", error);
    return jsonError("تعذر قراءة قائمة الطلبات.", 500, "INTERNAL_ERROR");
  }
}
