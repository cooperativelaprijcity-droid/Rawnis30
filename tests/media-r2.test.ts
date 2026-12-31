import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { presignProductImageSchema } from "../src/lib/validation";
import {
  buildPublicMediaUrl,
  getR2Config,
  getR2ConfigStatus,
} from "../src/modules/media/r2-config";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  buildMediaObjectKey,
  presignR2PutUrl,
  sanitizePathSegment,
  validateImageUploadInput,
} from "../src/modules/media/upload-rules";

const TEST_ENV = {
  R2_ACCOUNT_ID: "0123456789abcdef0123456789abcdef",
  R2_ACCESS_KEY_ID: "test-access-key-id",
  R2_SECRET_ACCESS_KEY: "super-secret-do-not-leak",
  R2_BUCKET_NAME: "rawnis30-media",
  NEXT_PUBLIC_MEDIA_BASE_URL: "https://media.rawnis30.example/",
};

describe("Media — Cloudflare R2 config status", () => {
  it("reports missing env vars when R2 is not configured", () => {
    const status = getR2ConfigStatus({});
    assert.equal(status.configured, false);
    assert.equal(status.missingEnvVars.length, 5);
    assert.equal(getR2Config({}), null);
  });

  it("rejects invalid account id, bucket name, or non-http URL", () => {
    const status = getR2ConfigStatus({
      ...TEST_ENV,
      R2_ACCOUNT_ID: "short",
      R2_BUCKET_NAME: "INVALID_BUCKET!",
      NEXT_PUBLIC_MEDIA_BASE_URL: "ftp://bad.example",
    });
    assert.equal(status.configured, false);
    assert.deepEqual(status.invalidEnvVars, [
      "R2_ACCOUNT_ID",
      "R2_BUCKET_NAME",
      "NEXT_PUBLIC_MEDIA_BASE_URL",
    ]);
  });

  it("parses valid R2 config and strips trailing slashes from public base URL", () => {
    const config = getR2Config(TEST_ENV);
    assert.ok(config);
    assert.equal(config.publicBaseUrl, "https://media.rawnis30.example");
    assert.equal(
      config.endpointHost,
      `${TEST_ENV.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`
    );
    assert.equal(
      buildPublicMediaUrl(config.publicBaseUrl, "/products/s1/a.webp"),
      "https://media.rawnis30.example/products/s1/a.webp"
    );
  });
});

describe("Media — Upload validation & object keys", () => {
  it("allows JPG, PNG, and WebP up to 5 MB and rejects SVG/GIF/oversize", () => {
    assert.deepEqual(
      validateImageUploadInput({ contentType: "image/jpeg", sizeBytes: 120_000 }),
      { ok: true, contentType: "image/jpeg", extension: "jpg" }
    );
    assert.deepEqual(
      validateImageUploadInput({ contentType: "image/png", sizeBytes: 500_000 }),
      { ok: true, contentType: "image/png", extension: "png" }
    );
    assert.deepEqual(
      validateImageUploadInput({
        contentType: "image/webp",
        sizeBytes: MAX_IMAGE_UPLOAD_BYTES,
      }),
      { ok: true, contentType: "image/webp", extension: "webp" }
    );

    const svg = validateImageUploadInput({
      contentType: "image/svg+xml",
      sizeBytes: 1024,
    });
    assert.equal(svg.ok, false);
    if (!svg.ok) assert.equal(svg.code, "UNSUPPORTED_TYPE");

    const oversize = validateImageUploadInput({
      contentType: "image/jpeg",
      sizeBytes: MAX_IMAGE_UPLOAD_BYTES + 1,
    });
    assert.equal(oversize.ok, false);
    if (!oversize.ok) assert.equal(oversize.code, "INVALID_SIZE");

    const empty = validateImageUploadInput({
      contentType: "image/png",
      sizeBytes: 0,
    });
    assert.equal(empty.ok, false);
  });

  it("sanitizes path traversal attempts in object keys", () => {
    assert.equal(sanitizePathSegment("../etc/passwd"), "etc-passwd");
    const fixedDate = new Date("2026-12-31T15:00:00.000Z");
    const key = buildMediaObjectKey({
      storeId: "../Store ID/01",
      extension: "webp",
      now: fixedDate,
      randomSuffix: "ABCDEF123456",
    });
    assert.equal(
      key,
      `products/store-id-01/2026/12/${fixedDate.getTime()}-abcdef123456.webp`
    );
    assert.ok(!key.includes(".."));
  });

  it("validates presign request payload via Zod", () => {
    const valid = presignProductImageSchema.safeParse({
      storeId: "store_123",
      contentType: "image/webp",
      sizeBytes: 250_000,
      fileName: "argan.webp",
    });
    assert.equal(valid.success, true);

    const invalid = presignProductImageSchema.safeParse({
      storeId: "store_123",
      contentType: "image/svg+xml",
      sizeBytes: 250_000,
    });
    assert.equal(invalid.success, false);
  });
});

describe("Media — AWS SigV4 presigned PUT URL", () => {
  it("generates a deterministic R2 presigned PUT URL without leaking secret key", () => {
    const config = getR2Config(TEST_ENV);
    assert.ok(config);

    const fixedDate = new Date("2026-12-31T15:00:00.000Z");
    const objectKey = "products/store-1/2026/12/1767193200000-abcdef123456.webp";

    const first = presignR2PutUrl({
      config,
      objectKey,
      contentType: "image/webp",
      expiresInSeconds: 300,
      now: fixedDate,
    });
    const second = presignR2PutUrl({
      config,
      objectKey,
      contentType: "image/webp",
      expiresInSeconds: 300,
      now: fixedDate,
    });

    assert.equal(first.uploadUrl, second.uploadUrl);
    assert.equal(
      first.publicUrl,
      `https://media.rawnis30.example/${objectKey}`
    );
    assert.deepEqual(first.requiredHeaders, { "Content-Type": "image/webp" });
    assert.ok(!first.uploadUrl.includes(TEST_ENV.R2_SECRET_ACCESS_KEY));

    const parsed = new URL(first.uploadUrl);
    assert.equal(parsed.protocol, "https:");
    assert.equal(parsed.host, config.endpointHost);
    assert.equal(parsed.pathname, `/${config.bucketName}/${objectKey}`);
    assert.equal(parsed.searchParams.get("X-Amz-Algorithm"), "AWS4-HMAC-SHA256");
    assert.equal(parsed.searchParams.get("X-Amz-Date"), "20261231T150000Z");
    assert.equal(parsed.searchParams.get("X-Amz-Expires"), "300");
    assert.equal(
      parsed.searchParams.get("X-Amz-SignedHeaders"),
      "content-type;host"
    );
    assert.equal(
      parsed.searchParams.get("X-Amz-Credential"),
      `${TEST_ENV.R2_ACCESS_KEY_ID}/20261231/auto/s3/aws4_request`
    );
    assert.match(
      parsed.searchParams.get("X-Amz-Signature") ?? "",
      /^[0-9a-f]{64}$/
    );
  });

  it("rejects object keys containing path traversal", () => {
    const config = getR2Config(TEST_ENV);
    assert.ok(config);
    assert.throws(() =>
      presignR2PutUrl({
        config,
        objectKey: "products/../secret.webp",
        contentType: "image/webp",
      })
    );
  });
});
