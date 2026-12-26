import {
  ensureDatabaseReady,
  jsonError,
  jsonOk,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { isAdminRole } from "@/lib/rbac";
import { isOrderMultiVendor } from "@/modules/orders/vendor-orders";

export const dynamic = "force-dynamic";

/**
 * جلب الطلبات المرتبطة بمتجر البائع فقط:
 * - لا يُرجع أبداً عناصر تخص متجراً آخر حتى لو كان الطلب مشتركاً بين عدة بائعين.
 */
export async function GET(request: Request) {
  const auth = await requireRole(request, ["VENDOR", "ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const isAdmin = isAdminRole(auth.session.role);

  try {
    const prisma = getPrismaClient();
    const orderItems = await prisma.orderItem.findMany({
      where: isAdmin ? undefined : { store: { ownerId: auth.session.userId } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderId: true,
        productId: true,
        storeId: true,
        productTitle: true,
        unitLabel: true,
        unitPriceMad: true,
        quantity: true,
        lineTotalMad: true,
        store: { select: { name: true, slug: true } },
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            paymentMethod: true,
            shippingCity: true,
            customerName: true,
            customerPhone: true,
            customerNotes: true,
            createdAt: true,
            updatedAt: true,
            _count: { select: { items: true } },
          },
        },
      },
    });

    const grouped = new Map<
      string,
      {
        id: string;
        orderNumber: string;
        status: string;
        paymentMethod: string;
        shippingCity: string;
        customerName: string;
        customerPhone: string;
        customerNotes: string | null;
        createdAt: Date;
        updatedAt: Date;
        vendorSubtotalMad: number;
        totalOrderItems: number;
        items: Array<{
          id: string;
          productId: string;
          storeId: string;
          storeName: string;
          productTitle: string;
          unitLabel: string;
          unitPriceMad: number;
          quantity: number;
          lineTotalMad: number;
        }>;
      }
    >();

    for (const item of orderItems) {
      const lineTotal = Number(item.lineTotalMad);
      const existing = grouped.get(item.orderId);
      const mappedItem = {
        id: item.id,
        productId: item.productId,
        storeId: item.storeId,
        storeName: item.store.name,
        productTitle: item.productTitle,
        unitLabel: item.unitLabel,
        unitPriceMad: Number(item.unitPriceMad),
        quantity: item.quantity,
        lineTotalMad: lineTotal,
      };

      if (existing) {
        existing.items.push(mappedItem);
        existing.vendorSubtotalMad += lineTotal;
      } else {
        const { _count, ...orderMeta } = item.order;
        grouped.set(item.orderId, {
          ...orderMeta,
          vendorSubtotalMad: lineTotal,
          totalOrderItems: _count.items,
          items: [mappedItem],
        });
      }
    }

    const orders = Array.from(grouped.values()).map(
      ({ totalOrderItems, ...order }) => ({
        ...order,
        isMultiVendor: isOrderMultiVendor({
          isAdmin,
          totalOrderItems,
          visibleOrderItems: order.items.length,
          visibleStoreIds: order.items.map((item) => item.storeId),
        }),
      })
    );
    return jsonOk({ orders, total: orders.length });
  } catch (error) {
    console.error("GET /api/vendor/orders error:", error);
    return jsonError("تعذر قراءة طلبات المتجر.", 500, "INTERNAL_ERROR");
  }
}
