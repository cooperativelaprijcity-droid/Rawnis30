import {
  ensureDatabaseReady,
  jsonError,
  jsonOk,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { PRODUCT_STATUS_VALUES } from "@/lib/validation";
import type { ProductStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set<string>(PRODUCT_STATUS_VALUES);

/**
 * قائمة المنتجات لمراجعة الإدارة (بما فيها PENDING_REVIEW وDRAFT وARCHIVED).
 */
export async function GET(request: Request) {
  const auth = await requireRole(request, ["ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status")?.trim();
  const searchParam = url.searchParams.get("search")?.trim();

  if (statusParam && !ALLOWED_STATUSES.has(statusParam)) {
    return jsonError(
      "قيمة فلتر حالة المنتج غير صالحة.",
      400,
      "INVALID_STATUS_FILTER"
    );
  }

  try {
    const prisma = getPrismaClient();
    const products = await prisma.product.findMany({
      where: {
        ...(statusParam ? { status: statusParam as ProductStatus } : {}),
        ...(searchParam
          ? {
              OR: [
                { title: { contains: searchParam, mode: "insensitive" } },
                { originNote: { contains: searchParam, mode: "insensitive" } },
                {
                  store: {
                    name: { contains: searchParam, mode: "insensitive" },
                  },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
      take: 100,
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
        createdAt: true,
        updatedAt: true,
        store: {
          select: {
            id: true,
            name: true,
            slug: true,
            city: true,
            status: true,
          },
        },
        category: {
          select: {
            slug: true,
            nameAr: true,
          },
        },
        images: {
          orderBy: { sortOrder: "asc" },
          take: 1,
          select: { url: true, alt: true },
        },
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
    console.error("GET /api/admin/products error:", error);
    return jsonError("تعذر قراءة المنتجات للمراجعة.", 500, "INTERNAL_ERROR");
  }
}
