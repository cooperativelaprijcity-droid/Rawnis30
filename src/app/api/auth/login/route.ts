import {
  buildSessionCookieOptions,
  createSessionToken,
  getAuthSecret,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import {
  ensureAuthReady,
  ensureDatabaseReady,
  jsonError,
  jsonOk,
  jsonUnauthorized,
  jsonValidationError,
  parseJsonBody,
} from "@/lib/api-response";
import { getPrismaClient } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

const LOGIN_IP_RATE_LIMIT = { limit: 30, windowMs: 15 * 60 * 1000 }; // 30 محاولة / 15 دقيقة لكل IP
const LOGIN_RATE_LIMIT = { limit: 10, windowMs: 15 * 60 * 1000 }; // 10 محاولات / 15 دقيقة لكل IP + بريد

export async function POST(request: Request) {
  const dbError = ensureDatabaseReady();
  if (dbError) return dbError;

  const authError = ensureAuthReady();
  if (authError) return authError;

  const ipRateLimitError = enforceRateLimit(
    request,
    "auth:login-ip",
    LOGIN_IP_RATE_LIMIT
  );
  if (ipRateLimitError) return ipRateLimitError;

  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = loginSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonValidationError(parsed.error);
  }

  const { email, password } = parsed.data;
  const rateLimitError = enforceRateLimit(request, "auth:login", {
    ...LOGIN_RATE_LIMIT,
    subject: email,
  });
  if (rateLimitError) return rateLimitError;

  const prisma = getPrismaClient();

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        locale: true,
        role: true,
        isActive: true,
        passwordHash: true,
        createdAt: true,
      },
    });

    if (
      !user ||
      !user.isActive ||
      !user.passwordHash ||
      !verifyPassword(password, user.passwordHash)
    ) {
      return jsonUnauthorized("بيانات الدخول غير صحيحة.");
    }

    const token = createSessionToken(
      {
        userId: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
      },
      getAuthSecret()
    );

    const response = jsonOk({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        locale: user.locale,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return jsonError(
      "تعذر تسجيل الدخول حالياً. حاول مرة أخرى لاحقاً.",
      500,
      "INTERNAL_ERROR"
    );
  }
}
