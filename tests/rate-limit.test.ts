import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  enforceRateLimit,
  getClientIp,
  MemoryRateLimiter,
} from "../src/lib/rate-limit";

describe("Security — MemoryRateLimiter", () => {
  it("allows requests within limit, blocks overflow, and resets after window", () => {
    const limiter = new MemoryRateLimiter();
    const start = 1_000_000;
    const windowMs = 60_000;

    const first = limiter.check("auth:login:1.2.3.4:a@b.com", 2, windowMs, start);
    assert.equal(first.allowed, true);
    assert.equal(first.remaining, 1);

    const second = limiter.check(
      "auth:login:1.2.3.4:a@b.com",
      2,
      windowMs,
      start + 1_000
    );
    assert.equal(second.allowed, true);
    assert.equal(second.remaining, 0);

    const third = limiter.check(
      "auth:login:1.2.3.4:a@b.com",
      2,
      windowMs,
      start + 2_000
    );
    assert.equal(third.allowed, false);
    assert.equal(third.remaining, 0);
    assert.ok(third.retryAfterSeconds >= 58);

    // مفتاح مختلف يجب أن لا يتأثر
    const otherKey = limiter.check("auth:login:5.6.7.8:a@b.com", 2, windowMs, start + 2_000);
    assert.equal(otherKey.allowed, true);

    // بعد انتهاء النافذة الزمنية يُعاد الفتح
    const afterReset = limiter.check(
      "auth:login:1.2.3.4:a@b.com",
      2,
      windowMs,
      start + windowMs + 1
    );
    assert.equal(afterReset.allowed, true);
    assert.equal(afterReset.remaining, 1);
  });

  it("extracts client IP safely from forwarding headers", () => {
    const reqForwarded = new Request("http://localhost/test", {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
    });
    assert.equal(getClientIp(reqForwarded), "203.0.113.10");

    const reqReal = new Request("http://localhost/test", {
      headers: { "x-real-ip": "198.51.100.4" },
    });
    assert.equal(getClientIp(reqReal), "198.51.100.4");

    const reqNone = new Request("http://localhost/test");
    assert.equal(getClientIp(reqNone), "unknown");
  });

  it("returns 429 with Retry-After when enforceRateLimit exceeds global IP scope", () => {
    const makeReq = (ip: string) =>
      new Request("http://localhost/api/auth/login", {
        headers: { "x-forwarded-for": ip },
      });

    const ip = "198.51.100.250";
    assert.equal(
      enforceRateLimit(makeReq(ip), "test:login-ip", { limit: 2, windowMs: 60_000 }),
      null
    );
    assert.equal(
      enforceRateLimit(makeReq(ip), "test:login-ip", { limit: 2, windowMs: 60_000 }),
      null
    );
    const blocked = enforceRateLimit(makeReq(ip), "test:login-ip", {
      limit: 2,
      windowMs: 60_000,
    });
    assert.ok(blocked);
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get("Retry-After")) >= 1);

    // عنوان IP مختلف لا يتأثر
    assert.equal(
      enforceRateLimit(makeReq("198.51.100.251"), "test:login-ip", {
        limit: 2,
        windowMs: 60_000,
      }),
      null
    );
  });
});
