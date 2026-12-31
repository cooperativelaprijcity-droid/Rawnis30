import { createHash, createHmac, randomBytes } from "node:crypto";
import { buildPublicMediaUrl, type R2Config } from "./r2-config";

/**
 * قواعد التحقق وتوقيع روابط الرفع المباشر (AWS Signature Version 4 Presigned PUT URL)
 * متوافقة مع Cloudflare R2 دون أي تبعيات خارجية (Zero Dependencies).
 *
 * لماذا نستبعد SVG؟ لتفادي ثغرات Stored XSS عند عرض ملفات مرفوعة من مستخدمين.
 */

export const ALLOWED_IMAGE_MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export type AllowedImageMimeType = keyof typeof ALLOWED_IMAGE_MIME_TO_EXT;
export type AllowedImageExtension = (typeof ALLOWED_IMAGE_MIME_TO_EXT)[AllowedImageMimeType];

export const ALLOWED_IMAGE_CONTENT_TYPES = Object.keys(
  ALLOWED_IMAGE_MIME_TO_EXT
) as AllowedImageMimeType[];

/** الحد الأقصى لحجم الصورة: 5 ميغابايت (مناسب للهاتف وللخطة المجانية). */
export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;

/** مدة صلاحية رابط الرفع الموقّع بالثواني (افتراضياً 5 دقائق). */
export const DEFAULT_PRESIGN_EXPIRES_SECONDS = 300;
export const MIN_PRESIGN_EXPIRES_SECONDS = 60;
export const MAX_PRESIGN_EXPIRES_SECONDS = 900;

export function isAllowedImageMimeType(value: string): value is AllowedImageMimeType {
  return Object.prototype.hasOwnProperty.call(ALLOWED_IMAGE_MIME_TO_EXT, value);
}

export type ImageUploadValidationResult =
  | { ok: true; contentType: AllowedImageMimeType; extension: AllowedImageExtension }
  | { ok: false; code: "UNSUPPORTED_TYPE" | "INVALID_SIZE"; message: string };

export function validateImageUploadInput(params: {
  contentType: string;
  sizeBytes: number;
}): ImageUploadValidationResult {
  const normalizedType = params.contentType.trim().toLowerCase();
  if (!isAllowedImageMimeType(normalizedType)) {
    return {
      ok: false,
      code: "UNSUPPORTED_TYPE",
      message: "نوع الصورة غير مدعوم. يُسمح فقط بصيغ JPG وPNG وWebP.",
    };
  }

  if (
    !Number.isInteger(params.sizeBytes) ||
    params.sizeBytes <= 0 ||
    params.sizeBytes > MAX_IMAGE_UPLOAD_BYTES
  ) {
    return {
      ok: false,
      code: "INVALID_SIZE",
      message: "حجم الصورة يجب أن يكون بين 1 بايت و5 ميغابايت كحد أقصى.",
    };
  }

  return {
    ok: true,
    contentType: normalizedType,
    extension: ALLOWED_IMAGE_MIME_TO_EXT[normalizedType],
  };
}

/**
 * ينظف معرّف المتجر لمنع أي محاولة Path Traversal (مثل ../).
 */
export function sanitizePathSegment(value: string, fallback = "store"): string {
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return cleaned || fallback;
}

/**
 * يولّد مسار تخزين فريد وآمن داخل Bucket على الخادم فقط.
 * مثال: products/cm123abc/2026/12/1767190000000-a1b2c3d4e5f6.webp
 */
export function buildMediaObjectKey(params: {
  storeId: string;
  extension: AllowedImageExtension;
  now?: Date;
  randomSuffix?: string;
}): string {
  const now = params.now ?? new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const timestamp = String(now.getTime());
  const safeStoreId = sanitizePathSegment(params.storeId, "store");
  const suffix =
    params.randomSuffix?.trim().toLowerCase().replace(/[^a-f0-9]/g, "") ||
    randomBytes(6).toString("hex");

  return `products/${safeStoreId}/${year}/${month}/${timestamp}-${suffix}.${params.extension}`;
}

/** ترميز RFC 3986 المطلوب لتوقيع AWS SigV4. */
function encodeRfc3986(input: string): string {
  return encodeURIComponent(input).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function encodeS3Path(path: string): string {
  return path
    .split("/")
    .map((segment) => encodeRfc3986(segment))
    .join("/");
}

function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function hmacSha256(key: string | Buffer, data: string): Buffer {
  return createHmac("sha256", key).update(data, "utf8").digest();
}

function formatAmzDate(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString();
  const dateStamp = iso.slice(0, 10).replace(/-/g, "");
  const timeStamp = iso.slice(11, 19).replace(/:/g, "");
  return {
    amzDate: `${dateStamp}T${timeStamp}Z`,
    dateStamp,
  };
}

export interface PresignedPutResult {
  uploadUrl: string;
  publicUrl: string;
  objectKey: string;
  expiresInSeconds: number;
  requiredHeaders: {
    "Content-Type": AllowedImageMimeType;
  };
}

/**
 * يولّد رابط رفع مباشر (Presigned PUT URL) متوافقاً مع Cloudflare R2
 * باستعمال AWS4-HMAC-SHA256 من وحدة node:crypto القياسية فقط.
 */
export function presignR2PutUrl(params: {
  config: R2Config;
  objectKey: string;
  contentType: AllowedImageMimeType;
  expiresInSeconds?: number;
  now?: Date;
}): PresignedPutResult {
  const { config, contentType } = params;
  const cleanKey = params.objectKey.replace(/^\/+/, "");
  if (!cleanKey || cleanKey.includes("..")) {
    throw new Error("Invalid media object key");
  }

  const expiresInSeconds = Math.min(
    MAX_PRESIGN_EXPIRES_SECONDS,
    Math.max(
      MIN_PRESIGN_EXPIRES_SECONDS,
      Math.floor(params.expiresInSeconds ?? DEFAULT_PRESIGN_EXPIRES_SECONDS)
    )
  );

  const now = params.now ?? new Date();
  const { amzDate, dateStamp } = formatAmzDate(now);
  const region = "auto";
  const service = "s3";
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const signedHeaders = "content-type;host";

  const canonicalUri = encodeS3Path(`/${config.bucketName}/${cleanKey}`);

  const queryParams: Array<[string, string]> = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${config.accessKeyId}/${credentialScope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(expiresInSeconds)],
    ["X-Amz-SignedHeaders", signedHeaders],
  ];

  const canonicalQueryString = queryParams
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`)
    .join("&");

  const canonicalHeaders = `content-type:${contentType}\nhost:${config.endpointHost}\n`;

  const canonicalRequest = [
    "PUT",
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const uploadUrl = `https://${config.endpointHost}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
  const publicUrl = buildPublicMediaUrl(config.publicBaseUrl, cleanKey);

  return {
    uploadUrl,
    publicUrl,
    objectKey: cleanKey,
    expiresInSeconds,
    requiredHeaders: {
      "Content-Type": contentType,
    },
  };
}
