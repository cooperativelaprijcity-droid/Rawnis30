import { revalidatePath } from "next/cache";
import {
  ensureDatabaseReady,
  jsonError,
  jsonNotFound,
  jsonOk,
  jsonValidationError,
  parseJsonBody,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { adminProductUpdateSchema } from "@/lib/validation";

/**
 * مراجعة ونشر أو أرشفة أو إبراز منتج من طرف الإدارة (ADMIN / SUPER_ADMIN).
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(request, ["ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = adminProductUpdateSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const { id } = await context.params;
  const { status: nextStatus, featured, note } = parsed.data;
  const prisma = getPrismaClient();

  try {
    const existing = await prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        featured: true,
        store: {
          select: { id: true, name: true, slug: true, status: true },
        },
      },
    });

    if (!existing) {
      return jsonNotFound("المنتج غير موجود.");
    }

    if (nextStatus === "PUBLISHED" && existing.store.status !== "APPROVED") {
      return jsonError(
        `لا يمكن نشر منتج تابع لمتجر غير معتمد (${existing.store.status}). اعتمد المتجر أولاً.`,
        400,
        "STORE_NOT_APPROVED"
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const product = await tx.product.update({
        where: { id: existing.id },
        data: {
          ...(nextStatus !== undefined ? { status: nextStatus } : {}),
          ...(featured !== undefined ? { featured } : {}),
        },
        select: {
          id: true,
          slug: true,
          title: true,
          shortSubtitle: true,
          originNote: true,
          priceMad: true,
          unitLabel: true,
          stock: true,
          status: true,
          featured: true,
          updatedAt: true,
        },
      });

      const actionLabel =
        nextStatus !== undefined && nextStatus !== existing.status
          ? `مراجعة المنتج: ${nextStatus}`
          : "تحديث إبراز المنتج";

      await tx.auditLog.create({
        data: {
          actorId: auth.session.userId,
          actorLabel: auth.session.name,
          action: actionLabel,
          entityType: "Product",
          entityId: existing.id,
          fromStatus: existing.status,
          toStatus: product.status,
          note:
            note ||
            `تم تحديث المنتج «${existing.title}» (${existing.store.name})${
              featured !== undefined ? ` — الإبراز: ${featured ? "نعم" : "لا"}` : ""
            }.`,
        },
      });

      return product;
    });

    try {
      revalidatePath("/");
      revalidatePath(`/products/${updated.slug}`);
      revalidatePath(`/stores/${existing.store.slug}`);
    } catch {
      // تجاهل أخطاء تحديث الكاش خارج سياق طلب Next.js القياسي
    }

    return jsonOk({
      product: {
        ...updated,
        priceMad: Number(updated.priceMad),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/products/[id] error:", error);
    return jsonError("تعذر تحديث حالة المنتج حالياً.", 500, "INTERNAL_ERROR");
  }
}
