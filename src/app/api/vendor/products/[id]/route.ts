import { Prisma } from "@prisma/client";
import {
  ensureDatabaseReady,
  jsonError,
  jsonForbidden,
  jsonNotFound,
  jsonOk,
  jsonValidationError,
  parseJsonBody,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { canManageStore } from "@/lib/rbac";
import { updateVendorProductSchema } from "@/lib/validation";
import { resolveUpdatedProductStatus } from "@/modules/catalog/product-review";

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

  const parsed = updateVendorProductSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const { id } = await context.params;
  const input = parsed.data;
  const prisma = getPrismaClient();

  try {
    const existing = await prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        status: true,
        store: { select: { id: true, name: true, ownerId: true } },
      },
    });

    if (!existing) {
      return jsonNotFound("المنتج غير موجود.");
    }

    if (!canManageStore(auth.session, existing.store.ownerId)) {
      return jsonForbidden("لا يمكنك تعديل منتج لا يخص متجرك.");
    }

    const nextStatus = resolveUpdatedProductStatus({
      role: auth.session.role,
      currentStatus: existing.status,
      input,
    });
    const revertedToReview =
      existing.status === "PUBLISHED" && nextStatus === "PENDING_REVIEW";

    const updated = await prisma.$transaction(async (tx) => {
      const product = await tx.product.update({
        where: { id: existing.id },
        data: {
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.shortSubtitle !== undefined
            ? { shortSubtitle: input.shortSubtitle }
            : {}),
          ...(input.description !== undefined
            ? { description: input.description }
            : {}),
          ...(input.originNote !== undefined
            ? { originNote: input.originNote }
            : {}),
          ...(input.priceMad !== undefined
            ? { priceMad: new Prisma.Decimal(input.priceMad.toFixed(2)) }
            : {}),
          ...(input.unitLabel !== undefined
            ? { unitLabel: input.unitLabel }
            : {}),
          ...(input.stock !== undefined ? { stock: input.stock } : {}),
          ...(nextStatus !== existing.status ? { status: nextStatus } : {}),
        },
        select: {
          id: true,
          slug: true,
          title: true,
          shortSubtitle: true,
          priceMad: true,
          unitLabel: true,
          stock: true,
          status: true,
          updatedAt: true,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: auth.session.userId,
          actorLabel: auth.session.name,
          action: revertedToReview
            ? "تعديل منتج منشور وإعادته للمراجعة"
            : "تعديل منتج البائع",
          entityType: "Product",
          entityId: existing.id,
          fromStatus: existing.status,
          toStatus: product.status,
          note: revertedToReview
            ? `تم تعديل بيانات أو سعر المنتج «${product.title}» داخل متجر «${existing.store.name}» وأُعيد إلى PENDING_REVIEW.`
            : `تم تعديل المنتج «${product.title}» داخل متجر «${existing.store.name}».`,
        },
      });

      return product;
    });

    return jsonOk({
      product: {
        ...updated,
        priceMad: Number(updated.priceMad),
      },
    });
  } catch (error) {
    console.error("PATCH /api/vendor/products/[id] error:", error);
    return jsonError("تعذر تعديل المنتج حالياً.", 500, "INTERNAL_ERROR");
  }
}
