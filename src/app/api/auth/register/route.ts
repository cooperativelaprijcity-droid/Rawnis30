import {
  buildSessionCookieOptions,
  createSessionToken,
  getAuthSecret,
  hashPassword,
  SAFE_USER_SELECT,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import {
  ensureAuthReady,
  ensureDatabaseReady,
  isPrismaErrorCode,
  jsonConflict,
  jsonCreated,
  jsonError,
  jsonValidationError,
  parseJsonBody,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validation";

const REGISTER_RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 }; // 5 حسابات / ساعة لكل IP

export async function POST(request: Request) {
  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const authError = ensureAuthReady();
  if (authError) return authError;

  const rateLimitError = enforceRateLimit(
    request,
    "auth:register",
    REGISTER_RATE_LIMIT
  );
  if (rateLimitError) return rateLimitError;

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = registerSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const { name, email, password, phone } = parsed.data;
  const prisma = getPrismaClient();

  try {
    const existingByEmail = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existingByEmail) {
      return jsonConflict("يوجد حساب مسجل بهذا البريد الإلكتروني بالفعل.");
    }

    const normalizedPhone = phone?.trim() || null;
    if (normalizedPhone) {
      const existingByPhone = await prisma.user.findUnique({
        where: { phone: normalizedPhone },
        select: { id: true },
      });
      if (existingByPhone) {
        return jsonConflict("يوجد حساب مسجل بهذا الرقم بالفعل.");
      }
    }

    // نثبّت الدور على CUSTOMER دائماً في التسجيل العام (لا نثق بأي دور قادم من العميل).
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: normalizedPhone,
        passwordHash: hashPassword(password),
        role: "CUSTOMER",
        locale: "ar",
        isActive: true,
      },
      select: SAFE_USER_SELECT,
    });

    const token = createSessionToken(
      {
        userId: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
      },
      getAuthSecret()
    );

    const response = jsonCreated({ user });
    response.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
    return response;
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      return jsonConflict("البريد الإلكتروني أو رقم الهاتف مسجل مسبقاً.");
    }
    console.error("Register error:", error);
    return jsonError(
      "تعذر إنشاء الحساب حالياً. حاول مرة أخرى لاحقاً.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
