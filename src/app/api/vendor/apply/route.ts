import {
  ensureDatabaseReady,
  isPrismaErrorCode,
  jsonConflict,
  jsonCreated,
  jsonError,
  jsonValidationError,
  parseJsonBody,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { buildReferenceCode, buildStoreSlug } from "@/lib/slug";
import { vendorApplySchema } from "@/lib/validation";
import { createEmptyChecklist } from "@/modules/vendor-onboarding/checklist";

export async function POST(request: Request) {
  // يتطلب تسجيل دخول لحماية البائعين ومنع الطلبات العشوائية (راجع company-brain/api/README.md).
  const auth = await requireRole(request, ["CUSTOMER", "VENDOR", "ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = vendorApplySchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const input = parsed.data;
  const prisma = getPrismaClient();

  try {
    const category = await prisma.category.findUnique({
      where: { slug: input.primaryCategorySlug },
      select: { slug: true },
    });
    if (!category) {
      return jsonError(
        "التصنيف الأساسي المحدد غير موجود.",
        400,
        "INVALID_CATEGORY"
      );
    }

    const referenceCode = buildReferenceCode("APP");
    const slug = buildStoreSlug(input.storeName);

    const store = await prisma.$transaction(async (tx) => {
      const created = await tx.store.create({
        data: {
          referenceCode,
          slug,
          name: input.storeName,
          kind: input.kind,
          status: "PENDING",
          ownerId: auth.session.userId,
          primaryCategorySlug: category.slug,
          contactName: input.contactName,
          whatsappPhone: input.whatsappPhone,
          city: input.city,
          region: input.region,
          story: input.story,
          productCountEstimate: input.productCountEstimate,
          priceRangeNote: input.priceRangeNote || null,
          sampleMediaUrl: input.sampleMediaUrl || null,
          sellerConfirmations: input.sellerConfirmations,
          verificationChecklist: createEmptyChecklist(),
          isDemo: false,
        },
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
          productCountEstimate: true,
          createdAt: true,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: auth.session.userId,
          actorLabel: auth.session.name,
          action: "إنشاء طلب انضمام بائع",
          entityType: "Store",
          entityId: created.id,
          toStatus: "PENDING",
          note: `تم إرسال طلب الانضمام بالرقم المرجعي ${created.referenceCode}.`,
        },
      });

      return created;
    });

    return jsonCreated({ store });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return jsonConflict("تعذر إنشاء مرجع فريد للطلب، المرجو المحاولة مجدداً.");
    }
    console.error("POST /api/vendor/apply error:", error);
    return jsonError(
      "تعذر حفظ طلب الانضمام حالياً.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
