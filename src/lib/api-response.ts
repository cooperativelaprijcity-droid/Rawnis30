import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import { getSessionFromRequest, isAuthConfigured } from "./auth";
import { getPrismaClient, isDatabaseConfigured } from "./prisma";
import { hasRole, type SessionUser, type UserRole } from "./rbac";

/**
 * أدوات موحدة لإجابات JSON وأخطاء HTTP والتحقق من الصلاحيات (RBAC) داخل API Routes.
 */

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function jsonCreated<T>(data: T) {
  return jsonOk(data, 201);
}

export function jsonError(
  message: string,
  status: number,
  code: string,
  details?: Record<string, string[]>
) {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status }
  );
}

export function jsonValidationError(error: ZodError) {
  const flattened = error.flatten();
  return jsonError(
    "البيانات المرسلة غير صالحة. المرجو مراجعة الحقول المطلوبة.",
    400,
    "VALIDATION_ERROR",
    flattened.fieldErrors as Record<string, string[]>
  );
}

export function jsonUnauthorized(
  message = "يجب تسجيل الدخول للوصول إلى هذا المورد."
) {
  return jsonError(message, 401, "UNAUTHORIZED");
}

export function jsonForbidden(
  message = "ليست لديك الصلاحية الكافية لتنفيذ هذا الإجراء."
) {
  return jsonError(message, 403, "FORBIDDEN");
}

export function jsonNotFound(message = "العنصر المطلوب غير موجود.") {
  return jsonError(message, 404, "NOT_FOUND");
}

export function jsonConflict(message: string, code = "CONFLICT") {
  return jsonError(message, 409, code);
}

export function jsonServiceUnavailable(code: string, message: string) {
  return jsonError(message, 503, code);
}

export async function parseJsonBody(
  request: Request
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  try {
    const data = await request.json();
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: jsonError(
        "تعذر قراءة جسم الطلب كـ JSON صالح.",
        400,
        "INVALID_JSON"
      ),
    };
  }
}

export function ensureDatabaseReady(): NextResponse | null {
  if (!isDatabaseConfigured()) {
    return jsonServiceUnavailable(
      "DATABASE_NOT_CONFIGURED",
      "قاعدة البيانات PostgreSQL غير مربوطة بعد (وضع العرض التجريبي). أضف DATABASE_URL في .env.local ثم شغّل الترحيلات."
    );
  }
  return null;
}

export function ensureAuthReady(): NextResponse | null {
  if (!isAuthConfigured()) {
    return jsonServiceUnavailable(
      "AUTH_SECRET_NOT_CONFIGURED",
      "مفتاح الجلسات AUTH_SECRET غير مضبوط أو أقصر من 32 حرفاً في متغيرات البيئة."
    );
  }
  return null;
}

/**
 * يتحقق من صلاحية الجلسة الموقّعة ويعيد قراءة الدور وحالة التفعيل (isActive)
 * مباشرة من PostgreSQL حتى تنعكس الترقيات أو تعطيل الحسابات فوراً دون انتظار انتهاء Cookie.
 */
export async function requireSession(
  request: Request
): Promise<{ ok: true; session: SessionUser } | { ok: false; response: NextResponse }> {
  const authNotReady = ensureAuthReady();
  if (authNotReady) return { ok: false, response: authNotReady };

  const tokenSession = getSessionFromRequest(request);
  if (!tokenSession) {
    return { ok: false, response: jsonUnauthorized() };
  }

  const dbNotReady = ensureDatabaseReady();
  if (dbNotReady) return { ok: false, response: dbNotReady };

  try {
    const prisma = getPrismaClient();
    const user = await prisma.user.findUnique({
      where: { id: tokenSession.userId },
      select: {
        id: true,
        role: true,
        name: true,
        email: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      return {
        ok: false,
        response: jsonUnauthorized("الجلسة غير صالحة أو تم تعطيل الحساب."),
      };
    }

    return {
      ok: true,
      session: {
        userId: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
      },
    };
  } catch (error) {
    console.error("Session verification error:", error);
    return {
      ok: false,
      response: jsonError("تعذر التحقق من الجلسة حالياً.", 500, "INTERNAL_ERROR"),
    };
  }
}

export async function requireRole(
  request: Request,
  allowedRoles: readonly UserRole[]
): Promise<{ ok: true; session: SessionUser } | { ok: false; response: NextResponse }> {
  const auth = await requireSession(request);
  if (!auth.ok) return auth;

  if (!hasRole(auth.session.role, allowedRoles)) {
    return { ok: false, response: jsonForbidden() };
  }
  return auth;
}

export function isPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === code
  );
}
