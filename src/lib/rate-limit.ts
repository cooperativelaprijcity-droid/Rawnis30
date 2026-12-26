import { NextResponse } from "next/server";

/**
 * محدد معدل الطلبات الخفيف داخل الذاكرة (In-Memory Fixed-Window Rate Limiter) بتكلفة 0 درهم.
 * ملاحظة مهمة للصدق التقني:
 * - في بيئات Serverless متعددة النسخ (مثل Vercel)، يحمي هذا المحدد كل نسخة خادم على حدة
 *   ويوفر حماية أساسية ضد التخمين والطلبات العشوائية في مرحلة MVP.
 * - عند نمو الزيارات يُنصح بربطه بمخزن مشترك (مثل Redis / Upstash Free Tier).
 */

interface BucketEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  resetAt: number;
}

const MAX_STORE_SIZE = 10_000;

export class MemoryRateLimiter {
  private readonly store = new Map<string, BucketEntry>();

  check(
    key: string,
    limit: number,
    windowMs: number,
    nowMs: number = Date.now()
  ): RateLimitResult {
    const existing = this.store.get(key);
    if (!existing || existing.resetAt <= nowMs) {
      if (this.store.size >= MAX_STORE_SIZE) {
        this.prune(nowMs);
      }
      const resetAt = nowMs + windowMs;
      this.store.set(key, { count: 1, resetAt });
      return {
        allowed: true,
        remaining: Math.max(0, limit - 1),
        retryAfterSeconds: 0,
        resetAt,
      };
    }

    if (existing.count >= limit) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((existing.resetAt - nowMs) / 1000)
      );
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
        resetAt: existing.resetAt,
      };
    }

    existing.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, limit - existing.count),
      retryAfterSeconds: 0,
      resetAt: existing.resetAt,
    };
  }

  private prune(nowMs: number) {
    this.store.forEach((entry, key) => {
      if (entry.resetAt <= nowMs) {
        this.store.delete(key);
      }
    });
    if (this.store.size >= MAX_STORE_SIZE) {
      const firstKey = this.store.keys().next().value;
      if (firstKey !== undefined) {
        this.store.delete(firstKey);
      }
    }
  }
}

export const defaultRateLimiter = new MemoryRateLimiter();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export function enforceRateLimit(
  request: Request,
  scope: string,
  options: { limit: number; windowMs: number; subject?: string }
): NextResponse | null {
  const ip = getClientIp(request);
  const key = options.subject
    ? `${scope}:${ip}:${options.subject.toLowerCase()}`
    : `${scope}:${ip}`;
  const result = defaultRateLimiter.check(key, options.limit, options.windowMs);

  if (result.allowed) {
    return null;
  }

  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "RATE_LIMIT_EXCEEDED",
        message: `تم تجاوز الحد المسموح به من المحاولات. المرجو الانتظار ${result.retryAfterSeconds} ثانية ثم المحاولة مجدداً.`,
      },
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSeconds),
      },
    }
  );
}
