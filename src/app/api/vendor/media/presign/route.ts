import {
  ensureDatabaseReady,
  jsonError,
  jsonForbidden,
  jsonNotFound,
  jsonOk,
  jsonServiceUnavailable,
  jsonValidationError,
  parseJsonBody,
  requireRole,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { canManageStore, isAdminRole } from "@/lib/rbac";
import { presignProductImageSchema } from "@/lib/validation";
import { getR2Config, getR2ConfigStatus } from "@/modules/media/r2-config";
import {
  ALLOWED_IMAGE_CONTENT_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
  buildMediaObjectKey,
  presignR2PutUrl,
  validateImageUploadInput,
} from "@/modules/media/upload-rules";

export const dynamic = "force-dynamic";

/**
 * GET /api/vendor/media/presign
 * يعيد حالة جاهزية التخزين السحابي (Cloudflare R2) وحدود الرفع المسموحة
 * دون كشف أي قيم سرية. محمي بصلاحية البائع أو الإدارة.
 */
export async function GET(request: Request) {
  const auth = await requireRole(request, ["VENDOR", "ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const status = getR2ConfigStatus();
  return jsonOk({
    configured: status.configured,
    maxFileSizeBytes: MAX_IMAGE_UPLOAD_BYTES,
    allowedContentTypes: ALLOWED_IMAGE_CONTENT_TYPES,
    missingEnvVars: status.missingEnvVars,
    invalidEnvVars: status.invalidEnvVars,
  });
}

/**
 * POST /api/vendor/media/presign
 * يولّد رابط رفع مباشر موقّع (AWS4-HMAC-SHA256 Presigned PUT URL) إلى Cloudflare R2
 * بعد التحقق من الصلاحية (RBAC)، ملكية المتجر، Rate Limit، ونوع وحجم الصورة.
 * لا تُقبل أي مسارات أو أسماء Buckets من المتصفح أبداً.
 */
export async function POST(request: Request) {
  const auth = await requireRole(request, ["VENDOR", "ADMIN", "SUPER_ADMIN"]);
  if (!auth.ok) return auth.response;

  const rateLimited = enforceRateLimit(
    request,
    `vendor:media:presign:${auth.session.userId}`,
    { limit: 20, windowMs: 60_000 }
  );
  if (rateLimited) return rateLimited;

  const r2Config = getR2Config();
  if (!r2Config) {
    return jsonServiceUnavailable(
      "MEDIA_STORAGE_NOT_CONFIGURED",
      "التخزين السحابي للصور (Cloudflare R2) غير مفعّل بعد. يمكنك حالياً لصق رابط صورة خارجي (https://) أو ترك الحقل اختيارياً."
    );
  }

  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = presignProductImageSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const validation = validateImageUploadInput({
    contentType: parsed.data.contentType,
    sizeBytes: parsed.data.sizeBytes,
  });
  if (!validation.ok) {
    return jsonError(validation.message, 400, validation.code);
  }

  try {
    const prisma = getPrismaClient();
    const store = await prisma.store.findUnique({
      where: { id: parsed.data.storeId },
      select: { id: true, ownerId: true, status: true },
    });

    if (!store) {
      return jsonNotFound("المتجر غير موجود.");
    }
    if (!canManageStore(auth.session, store.ownerId)) {
      return jsonForbidden("لا يمكنك رفع صور لمتجر لا تملكه.");
    }
    if (!isAdminRole(auth.session.role) && store.status !== "APPROVED") {
      return jsonForbidden(
        "لا يمكن رفع صور المنتجات قبل موافقة الإدارة على المتجر (APPROVED)."
      );
    }

    const objectKey = buildMediaObjectKey({
      storeId: store.id,
      extension: validation.extension,
    });

    const presigned = presignR2PutUrl({
      config: r2Config,
      objectKey,
      contentType: validation.contentType,
    });

    return jsonOk(presigned);
  } catch (error) {
    console.error("POST /api/vendor/media/presign error:", error);
    return jsonError("تعذر تجهيز رابط رفع الصورة حالياً.", 500, "INTERNAL_ERROR");
  }
}
