/**
 * إعدادات التخزين السحابي Cloudflare R2 (متوافق مع S3 API — خطة مجانية Free Tier).
 *
 * قواعد الأمان والميزانية الصفرية:
 * - لا تُخزّن أي مفاتيح أو أسرار داخل المستودع أبداً.
 * - تُقرأ القيم فقط من متغيرات البيئة في الخادم (Server-only).
 * - إذا لم تُضبط المتغيرات بعد، تعود الوحدة بحالة `configured: false`
 *   دون تعطيل التطبيق أو كشف أي بيانات حساسة.
 */

export const R2_REQUIRED_ENV_VARS = [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
  "NEXT_PUBLIC_MEDIA_BASE_URL",
] as const;

export type R2EnvVarName = (typeof R2_REQUIRED_ENV_VARS)[number];

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string;
  endpointHost: string;
}

export interface R2ConfigStatus {
  configured: boolean;
  missingEnvVars: R2EnvVarName[];
  invalidEnvVars: R2EnvVarName[];
}

const DEFAULT_BUCKET_NAME = "rawnis30-media";

function normalizeBaseUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    // في الإنتاج يُشترط HTTPS لضمان أمن الصور وتوافق سياسات المتصفح
    if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function isValidR2AccountId(value: string): boolean {
  return /^[a-zA-Z0-9]{16,64}$/.test(value);
}

export function isValidR2BucketName(value: string): boolean {
  return /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(value);
}

export function getR2ConfigStatus(
  env: Record<string, string | undefined> = process.env
): R2ConfigStatus {
  const missingEnvVars: R2EnvVarName[] = [];
  const invalidEnvVars: R2EnvVarName[] = [];

  const accountId = env.R2_ACCOUNT_ID?.trim() ?? "";
  const accessKeyId = env.R2_ACCESS_KEY_ID?.trim() ?? "";
  const secretAccessKey = env.R2_SECRET_ACCESS_KEY?.trim() ?? "";
  const bucketName = env.R2_BUCKET_NAME?.trim() || DEFAULT_BUCKET_NAME;
  const publicBaseUrl = env.NEXT_PUBLIC_MEDIA_BASE_URL?.trim() ?? "";

  if (!accountId) missingEnvVars.push("R2_ACCOUNT_ID");
  else if (!isValidR2AccountId(accountId)) invalidEnvVars.push("R2_ACCOUNT_ID");

  if (!accessKeyId) missingEnvVars.push("R2_ACCESS_KEY_ID");
  if (!secretAccessKey) missingEnvVars.push("R2_SECRET_ACCESS_KEY");

  if (!env.R2_BUCKET_NAME?.trim()) {
    missingEnvVars.push("R2_BUCKET_NAME");
  } else if (!isValidR2BucketName(bucketName)) {
    invalidEnvVars.push("R2_BUCKET_NAME");
  }

  if (!publicBaseUrl) missingEnvVars.push("NEXT_PUBLIC_MEDIA_BASE_URL");
  else if (!normalizeBaseUrl(publicBaseUrl)) {
    invalidEnvVars.push("NEXT_PUBLIC_MEDIA_BASE_URL");
  }

  return {
    configured: missingEnvVars.length === 0 && invalidEnvVars.length === 0,
    missingEnvVars,
    invalidEnvVars,
  };
}

export function getR2Config(
  env: Record<string, string | undefined> = process.env
): R2Config | null {
  const status = getR2ConfigStatus(env);
  if (!status.configured) return null;

  const accountId = env.R2_ACCOUNT_ID!.trim();
  const accessKeyId = env.R2_ACCESS_KEY_ID!.trim();
  const secretAccessKey = env.R2_SECRET_ACCESS_KEY!.trim();
  const bucketName = env.R2_BUCKET_NAME!.trim();
  const publicBaseUrl = normalizeBaseUrl(env.NEXT_PUBLIC_MEDIA_BASE_URL!.trim());
  if (!publicBaseUrl) return null;

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl,
    endpointHost: `${accountId}.r2.cloudflarestorage.com`,
  };
}

export function isR2Configured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return getR2ConfigStatus(env).configured;
}

export function buildPublicMediaUrl(publicBaseUrl: string, objectKey: string): string {
  const cleanBase = publicBaseUrl.replace(/\/+$/, "");
  const cleanKey = objectKey.replace(/^\/+/, "");
  return `${cleanBase}/${cleanKey}`;
}
