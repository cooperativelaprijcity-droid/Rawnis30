import { Prisma } from "@prisma/client";
import {
  ensureDatabaseReady,
  isPrismaErrorCode,
  jsonConflict,
  jsonCreated,
  jsonError,
  jsonForbidden,
  jsonNotFound,
  jsonOk,
  jsonValidationError,
  parseJsonBody,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { canManageStore, isAdminRole } from "@/lib/rbac";
import { buildProductSlug } from "@/lib/slug";
import { createVendorProductSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireRole(request, ["VENDOR", "ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const url = new URL(request.url);
  const storeIdFilter = url.searchParams.get("storeId")?.trim() || undefined;
  const isAdmin = isAdminRole(auth.session.role);

  try {
    const prisma = getPrismaClient();
    const products = await prisma.product.findMany({
      where: {
        ...(storeIdFilter ? { storeId: storeIdFilter } : {}),
        ...(isAdmin ? {} : { store: { ownerId: auth.session.userId } }),
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        shortSubtitle: true,
        description: true,
        originNote: true,
        priceMad: true,
        unitLabel: true,
        stock: true,
        status: true,
        featured: true,
        isDemo: true,
        storeId: true,
        createdAt: true,
        updatedAt: true,
        store: { select: { id: true, name: true, slug: true, status: true } },
        category: { select: { slug: true, nameAr: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true, alt: true } },
      },
    });

    return jsonOk({
      products: products.map((product) => ({
        ...product,
        priceMad: Number(product.priceMad),
      })),
      total: products.length,
    });
  } catch (error) {
    console.error("GET /api/vendor/products error:", error);
    return jsonError("تعذر قراءة منتجات البائع.", 500, "INTERNAL_ERROR");
  }
}

export async function POST(request: Request) {
  const auth = await requireRole(request, ["VENDOR", "ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = createVendorProductSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const input = parsed.data;
  const prisma = getPrismaClient();

  try {
    const [store, category] = await Promise.all([
      prisma.store.findUnique({
        where: { id: input.storeId },
        select: { id: true, name: true, ownerId: true, status: true },
      }),
      prisma.category.findUnique({
        where: { slug: input.categorySlug },
        select: { id: true, slug: true },
      }),
    ]);

    if (!store) {
      return jsonNotFound("المتجر غير موجود.");
    }
    if (!canManageStore(auth.session, store.ownerId)) {
      return jsonForbidden("لا يمكنك إضافة منتج لمتجر لا تملكه.");
    }
    if (!isAdminRole(auth.session.role) && store.status !== "APPROVED") {
      return jsonForbidden(
        "لا يمكن إضافة منتجات قبل موافقة الإدارة على المتجر (APPROVED)."
      );
    }
    if (!category) {
      return jsonError("التصنيف المحدد غير موجود.", 400, "INVALID_CATEGORY");
    }

    const slug = buildProductSlug(input.title);
    const product = await prisma.$transaction(async (tx) => {
      // يبدأ المنتج بحالة PENDING_REVIEW ليُراجع قبل النشر العام (حماية ضد الادعاءات غير الموثقة).
      const created = await tx.product.create({
        data: {
          slug,
          title: input.title,
          shortSubtitle: input.shortSubtitle,
          description: input.description,
          originNote: input.originNote,
          priceMad: new Prisma.Decimal(input.priceMad.toFixed(2)),
          unitLabel: input.unitLabel,
          stock: input.stock,
          status: "PENDING_REVIEW",
          storeId: store.id,
          categoryId: category.id,
          isDemo: false,
          ...(input.imageUrl
            ? {
                images: {
                  create: {
                    url: input.imageUrl,
                    alt: input.imageAlt || input.title,
                    sortOrder: 0,
                  },
                },
              }
            : {}),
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
          storeId: true,
          createdAt: true,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: auth.session.userId,
          actorLabel: auth.session.name,
          action: "إضافة منتج جديد للمراجعة",
          entityType: "Product",
          entityId: created.id,
          toStatus: "PENDING_REVIEW",
          note: `تمت إضافة المنتج «${created.title}» داخل متجر «${store.name}».`,
        },
      });

      return created;
    });

    return jsonCreated({
      product: {
        ...product,
        priceMad: Number(product.priceMad),
      },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return jsonConflict("تعذر توليد رابط فريد للمنتج، المرجو المحاولة مجدداً.");
    }
    console.error("POST /api/vendor/products error:", error);
    return jsonError("تعذر إضافة المنتج حالياً.", 500, "INTERNAL_ERROR");
  }
}
