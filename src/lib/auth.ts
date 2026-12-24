import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { isUserRole, type SessionUser, type UserRole } from "./rbac";

/**
 * وحدة المصادقة المبدئية الخفيفة (Auth) باستخدام Node.js crypto المدمج:
 * - تشفير كلمات المرور بخوارزمية scrypt مع Salt عشوائي مستقل لكل مستخدم.
 * - جلسات موقّعة بـ HMAC-SHA256 داخل Cookie محمية (HttpOnly + SameSite=Lax).
 * - بدون أي خدمة مدفوعة أو اعتماد خارجي (ميزانية 0 درهم).
 */

export const SESSION_COOKIE_NAME = "rawnis30_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 أيام
const MIN_SECRET_LENGTH = 32;
const SCRYPT_KEY_LENGTH = 64;

interface SessionTokenPayload {
  sub: string;
  role: UserRole;
  name: string;
  email: string | null;
  iat: number;
  exp: number;
}

/**
 * التحقق من توفر AUTH_SECRET بقوة كافية (32 حرفاً على الأقل) قبل تفعيل الجلسات.
 */
export function isAuthConfigured(): boolean {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret === "replace-with-strong-random-secret") {
    return false;
  }
  return secret.length >= MIN_SECRET_LENGTH;
}

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret === "replace-with-strong-random-secret" || secret.length < MIN_SECRET_LENGTH) {
    throw new Error("AUTH_SECRET_NOT_CONFIGURED");
  }
  return secret;
}

/**
 * تشفير كلمة المرور باستخدام scrypt مع salt عشوائي لكل مستخدم.
 * الصيغة المخزنة: scrypt$<saltHex>$<derivedKeyHex>
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/**
 * التحقق من كلمة المرور باستخدام مقارنة ثابتة الزمن (timingSafeEqual) لتفادي هجمات التوقيت.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || typeof storedHash !== "string") return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  const [, saltHex, expectedHex] = parts;
  if (!saltHex || !expectedHex || expectedHex.length !== SCRYPT_KEY_LENGTH * 2) {
    return false;
  }

  try {
    const derived = scryptSync(password, saltHex, SCRYPT_KEY_LENGTH);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

/**
 * إنشاء رمز جلسة موقّع (Signed Token) بصيغة <payload>.<signature>.
 */
export function createSessionToken(
  user: SessionUser,
  secret: string,
  ttlSeconds: number = SESSION_TTL_SECONDS,
  nowMs: number = Date.now()
): string {
  const iat = Math.floor(nowMs / 1000);
  const exp = iat + ttlSeconds;
  const payload: SessionTokenPayload = {
    sub: user.userId,
    role: user.role,
    name: user.name,
    email: user.email,
    iat,
    exp,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = signPayload(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

/**
 * التحقق من صحة وتوقيع وانتهاء صلاحية رمز الجلسة.
 */
export function verifySessionToken(
  token: string | undefined | null,
  secret: string,
  nowMs: number = Date.now()
): SessionUser | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, receivedSig] = parts;
  if (!encodedPayload || !receivedSig) return null;

  const expectedSig = signPayload(encodedPayload, secret);
  const receivedBuf = Buffer.from(receivedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (receivedBuf.length !== expectedBuf.length) return null;
  if (!timingSafeEqual(receivedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(encodedPayload)) as Partial<SessionTokenPayload>;
    if (
      typeof parsed.sub !== "string" ||
      !parsed.sub ||
      !isUserRole(parsed.role) ||
      typeof parsed.name !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    const nowSec = Math.floor(nowMs / 1000);
    if (parsed.exp <= nowSec) return null;

    return {
      userId: parsed.sub,
      role: parsed.role,
      name: parsed.name,
      email: typeof parsed.email === "string" ? parsed.email : null,
    };
  } catch {
    return null;
  }
}

/**
 * استخراج قيمة Cookie من ترويسة Cookie الخام بدون الاعتماد على مكتبات خارجية.
 */
export function extractCookieValue(
  cookieHeader: string | null | undefined,
  name: string
): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const eqIndex = pair.indexOf("=");
    if (eqIndex === -1) continue;
    const key = pair.slice(0, eqIndex).trim();
    if (key === name) {
      const rawValue = pair.slice(eqIndex + 1).trim();
      try {
        return decodeURIComponent(rawValue);
      } catch {
        return rawValue;
      }
    }
  }
  return null;
}

/**
 * قراءة الجلسة الحالية من Request داخل Route Handlers.
 */
export function getSessionFromRequest(request: Request): SessionUser | null {
  if (!isAuthConfigured()) return null;
  const token = extractCookieValue(
    request.headers.get("cookie"),
    SESSION_COOKIE_NAME
  );
  if (!token) return null;
  return verifySessionToken(token, getAuthSecret());
}

export function buildSessionCookieOptions(maxAge: number = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

/**
 * حقول المستخدم الآمنة للإرجاع عبر API (دون passwordHash أبداً).
 */
export const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  locale: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;
