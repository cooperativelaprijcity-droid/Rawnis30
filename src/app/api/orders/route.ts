import { Prisma } from "@prisma/client";
import { getSessionFromRequest, isAuthConfigured } from "@/lib/auth";
import {
  ensureDatabaseReady,
  jsonConflict,
  jsonCreated,
  jsonError,
  jsonOk,
  jsonValidationError,
  parseJsonBody,
  requireSession,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { buildReferenceCode } from "@/lib/slug";
import { createOrderSchema } from "@/lib/validation";

const ORDER_CREATE_RATE_LIMIT = { limit: 10, windowMs: 10 * 60 * 1000 }; // 10 طلبات / 10 دقائق لكل IP

class OrderValidationError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string
  ) {
    super(message);
  }
}

/**
 * قائمة طلبات المستخدم المسجّل حالياً (بعزل صارم بـ customerId).
 */
export async function GET(request: Request) {
  const auth = await requireSession(request);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  try {
    const prisma = getPrismaClient();
    const orders = await prisma.order.findMany({
      where: { customerId: auth.session.userId },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentMethod: true,
        shippingCity: true,
        shippingAddr: true,
        subtotalMad: true,
        shippingMad: true,
        totalMad: true,
        createdAt: true,
        updatedAt: true,
        items: {
          select: {
            id: true,
            productTitle: true,
            unitLabel: true,
            unitPriceMad: true,
            quantity: true,
            lineTotalMad: true,
            store: { select: { name: true, slug: true } },
          },
        },
      },
    });

    return jsonOk({
      orders: orders.map((order) => ({
        ...order,
        subtotalMad: Number(order.subtotalMad),
        shippingMad: Number(order.shippingMad),
        totalMad: Number(order.totalMad),
        items: order.items.map((item) => ({
          ...item,
          storeName: item.store.name,
          storeSlug: item.store.slug,
          unitPriceMad: Number(item.unitPriceMad),
          lineTotalMad: Number(item.lineTotalMad),
        })),
      })),
      total: orders.length,
    });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return jsonError("تعذر قراءة قائمة طلباتك حالياً.", 500, "INTERNAL_ERROR");
  }
}

/**
 * إنشاء طلب جديد (الدفع عند الاستلام COD).
 * - متاح للمستخدم المسجل أو للضيف (Guest COD Checkout) لتسهيل الطلب من الهاتف في MVP.
 * - جميع الأسعار تُحسب في الخادم من جدول Product باستخدام Decimal(10, 2) ولا نثق بأي سعر من العميل.
 * - يُخصم المخزون داخل Transaction ذرية لتفادي بيع نفس القطعة مرتين.
 */
export async function POST(request: Request) {
  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const rateLimitError = enforceRateLimit(
    request,
    "orders:create",
    ORDER_CREATE_RATE_LIMIT
  );
  if (rateLimitError) return rateLimitError;

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = createOrderSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const input = parsed.data;
  const tokenSession = isAuthConfigured() ? getSessionFromRequest(request) : null;

  // دمج الكميات إذا تكرر نفس productId في القائمة
  const quantityByProductId = new Map<string, number>();
  for (const item of input.items) {
    const nextQty = (quantityByProductId.get(item.productId) ?? 0) + item.quantity;
    if (nextQty > 20) {
      return jsonError(
        "الحد الأقصى للكمية من نفس المنتج في الطلب الواحد هو 20.",
        400,
        "MAX_QUANTITY_EXCEEDED"
      );
    }
    quantityByProductId.set(item.productId, nextQty);
  }

  const productIds = Array.from(quantityByProductId.keys());
  const prisma = getPrismaClient();

  try {
    const activeCustomer = tokenSession
      ? await prisma.user.findUnique({
          where: { id: tokenSession.userId },
          select: { id: true, name: true, isActive: true },
        })
      : null;
    const session =
      activeCustomer && activeCustomer.isActive
        ? { userId: activeCustomer.id, name: activeCustomer.name }
        : null;

    const order = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
          status: "PUBLISHED",
          store: { status: "APPROVED" },
        },
        select: {
          id: true,
          title: true,
          unitLabel: true,
          priceMad: true,
          stock: true,
          storeId: true,
        },
      });

      if (products.length !== productIds.length) {
        throw new OrderValidationError(
          "أحد المنتجات المختارة غير متاح حالياً أو لم يعد منشوراً.",
          400,
          "PRODUCT_UNAVAILABLE"
        );
      }

      let subtotal = new Prisma.Decimal(0);
      const orderItemsData: Array<{
        productId: string;
        storeId: string;
        productTitle: string;
        unitLabel: string;
        unitPriceMad: Prisma.Decimal;
        quantity: number;
        lineTotalMad: Prisma.Decimal;
      }> = [];

      for (const product of products) {
        const quantity = quantityByProductId.get(product.id) ?? 0;

        // خصم ذري مشروط بتوفر المخزون لمنع التضارب بين الطلبات المتزامنة
        const decremented = await tx.product.updateMany({
          where: {
            id: product.id,
            stock: { gte: quantity },
          },
          data: {
            stock: { decrement: quantity },
          },
        });

        if (decremented.count === 0) {
          throw new OrderValidationError(
            `الكمية المطلوبة من «${product.title}» غير متوفرة حالياً في المخزون.`,
            409,
            "INSUFFICIENT_STOCK"
          );
        }

        const unitPrice = new Prisma.Decimal(product.priceMad.toString());
        const lineTotal = unitPrice.mul(quantity);
        subtotal = subtotal.add(lineTotal);

        orderItemsData.push({
          productId: product.id,
          storeId: product.storeId,
          productTitle: product.title,
          unitLabel: product.unitLabel,
          unitPriceMad: unitPrice,
          quantity,
          lineTotalMad: lineTotal,
        });
      }

      // رسوم الشحن تُؤكد لاحقاً يدوياً حسب المدينة في مرحلة MVP.
      const shippingMad = new Prisma.Decimal(0);
      const totalMad = subtotal.add(shippingMad);
      const orderNumber = buildReferenceCode("ORD");

      const created = await tx.order.create({
        data: {
          orderNumber,
          customerId: session?.userId ?? null,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          shippingCity: input.shippingCity,
          shippingAddr: input.shippingAddr,
          customerNotes: input.customerNotes || null,
          subtotalMad: subtotal,
          shippingMad,
          totalMad,
          paymentMethod: "COD",
          status: "PENDING_CONFIRMATION",
          items: {
            create: orderItemsData,
          },
        },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          paymentMethod: true,
          subtotalMad: true,
          shippingMad: true,
          totalMad: true,
          shippingCity: true,
          createdAt: true,
          items: {
            select: {
              id: true,
              productId: true,
              productTitle: true,
              unitLabel: true,
              unitPriceMad: true,
              quantity: true,
              lineTotalMad: true,
            },
          },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: session?.userId ?? null,
          actorLabel: session?.name ?? "ضيف (COD)",
          action: "إنشاء طلب جديد (COD)",
          entityType: "Order",
          entityId: created.id,
          toStatus: "PENDING_CONFIRMATION",
          note: `الطلب ${created.orderNumber} بمجموع منتجات ${subtotal.toFixed(2)} د.م. (قبل تأكيد التوصيل).`,
        },
      });

      return created;
    });

    return jsonCreated({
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
    if (error instanceof OrderValidationError) {
      if (error.status === 409) {
        return jsonConflict(error.message, error.code);
      }
      return jsonError(error.message, error.status, error.code);
    }
    console.error("POST /api/orders error:", error);
    return jsonError(
      "تعذر تسجيل الطلب حالياً. حاول مرة أخرى لاحقاً.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
