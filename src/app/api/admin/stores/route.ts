import {
  ensureDatabaseReady,
  jsonError,
  jsonOk,
  jsonValidationError,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { storeStatusSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireRole(request, ["ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const url = new URL(request.url);
  const rawStatus = url.searchParams.get("status")?.trim();
  let statusFilter:
    | "PENDING"
    | "IN_REVIEW"
    | "NEEDS_INFO"
    | "APPROVED"
    | "REJECTED"
    | undefined;

  if (rawStatus) {
    const parsedStatus = storeStatusSchema.safeParse(rawStatus);
    if (!parsedStatus.success) {
      return jsonValidationError(parsedStatus.error);
    }
    statusFilter = parsedStatus.data;
  }

  try {
    const prisma = getPrismaClient();
    const stores = await prisma.store.findMany({
      where: statusFilter ? { status: statusFilter } : undefined,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        referenceCode: true,
        slug: true,
        name: true,
        kind: true,
        status: true,
        primaryCategorySlug: true,
        contactName: true,
        whatsappPhone: true,
        city: true,
        region: true,
        story: true,
        productCountEstimate: true,
        priceRangeNote: true,
        sampleMediaUrl: true,
        sellerConfirmations: true,
        verificationChecklist: true,
        adminNotes: true,
        verifiedAt: true,
        isDemo: true,
        createdAt: true,
        updatedAt: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return jsonOk({ stores, total: stores.length });
  } catch (error) {
    console.error("GET /api/admin/stores error:", error);
    return jsonError(
      "تعذر تحميل قائمة المتاجر وطلبات الانضمام.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
