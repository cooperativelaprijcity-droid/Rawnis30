import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createSessionToken,
  extractCookieValue,
  hashPassword,
  verifyPassword,
  verifySessionToken,
} from "../src/lib/auth";
import {
  canAccessOrder,
  canApplyAsVendor,
  canManageStore,
  hasRole,
  isAdminRole,
} from "../src/lib/rbac";
import {
  adminStoreApproveSchema,
  adminStoreUpdateSchema,
  createOrderSchema,
  loginSchema,
  registerSchema,
  vendorApplySchema,
} from "../src/lib/validation";
import {
  evaluateChecklistForApproval,
  mergeVerificationChecklist,
} from "../src/modules/vendor-onboarding/admin-review";
import { FIELD_VERIFICATION_CHECKLIST } from "../src/modules/vendor-onboarding/checklist";

const TEST_SECRET = "test-only-secret-value-must-be-at-least-32-chars-long";

describe("Auth — Password hashing (scrypt)", () => {
  it("hashes password with random salt and verifies correctly", () => {
    const hash1 = hashPassword("StrongPass123!");
    const hash2 = hashPassword("StrongPass123!");

    assert.notEqual(hash1, hash2, "Different salts must produce different hashes");
    assert.ok(hash1.startsWith("scrypt$"));
    assert.equal(verifyPassword("StrongPass123!", hash1), true);
    assert.equal(verifyPassword("WrongPass!", hash1), false);
    assert.equal(verifyPassword("StrongPass123!", "invalid-hash"), false);
  });
});

describe("Auth — Signed session tokens (HMAC-SHA256)", () => {
  it("creates and verifies a valid session token", () => {
    const now = Date.parse("2026-12-24T12:00:00Z");
    const token = createSessionToken(
      {
        userId: "user_1",
        role: "ADMIN",
        name: "Founder",
        email: "founder@example.com",
      },
      TEST_SECRET,
      3600,
      now
    );

    const verified = verifySessionToken(token, TEST_SECRET, now + 1000);
    assert.deepEqual(verified, {
      userId: "user_1",
      role: "ADMIN",
      name: "Founder",
      email: "founder@example.com",
    });
  });

  it("rejects tampered, wrong-secret, and expired tokens", () => {
    const now = Date.parse("2026-12-24T12:00:00Z");
    const token = createSessionToken(
      {
        userId: "user_1",
        role: "CUSTOMER",
        name: "Buyer",
        email: "buyer@example.com",
      },
      TEST_SECRET,
      60,
      now
    );

    assert.equal(verifySessionToken(token, "another-secret-with-at-least-32-characters"), null);
    assert.equal(verifySessionToken(`${token}x`, TEST_SECRET, now), null);
    assert.equal(verifySessionToken(token, TEST_SECRET, now + 61_000), null);
  });

  it("extracts cookie value safely from header", () => {
    const header = "theme=sand; rawnis30_session=abc.def%3D1; foo=bar";
    assert.equal(extractCookieValue(header, "rawnis30_session"), "abc.def=1");
    assert.equal(extractCookieValue(header, "missing"), null);
  });
});

describe("RBAC — Role permissions", () => {
  it("restricts admin and store/order access properly", () => {
    assert.equal(isAdminRole("ADMIN"), true);
    assert.equal(isAdminRole("SUPER_ADMIN"), true);
    assert.equal(isAdminRole("VENDOR"), false);
    assert.equal(isAdminRole("CUSTOMER"), false);

    assert.equal(hasRole("CUSTOMER", ["ADMIN", "SUPER_ADMIN"]), false);
    assert.equal(canApplyAsVendor("CUSTOMER"), true);

    assert.equal(
      canAccessOrder({ userId: "u1", role: "CUSTOMER" }, "u1"),
      true
    );
    assert.equal(
      canAccessOrder({ userId: "u1", role: "CUSTOMER" }, "u2"),
      false
    );
    assert.equal(
      canAccessOrder({ userId: "u1", role: "CUSTOMER" }, null),
      false
    );
    assert.equal(
      canAccessOrder({ userId: "admin1", role: "ADMIN" }, null),
      true
    );

    assert.equal(
      canManageStore({ userId: "v1", role: "VENDOR" }, "v1"),
      true
    );
    assert.equal(
      canManageStore({ userId: "v1", role: "VENDOR" }, "v2"),
      false
    );
    assert.equal(
      canManageStore({ userId: "c1", role: "CUSTOMER" }, "c1"),
      false
    );
  });
});

describe("Validation — Zod schemas", () => {
  it("validates register and login payloads", () => {
    assert.equal(
      registerSchema.safeParse({
        name: "Amina",
        email: "AMINA@Example.com",
        password: "Password123",
        phone: "06 12 34 56 78",
      }).success,
      true
    );
    assert.equal(
      registerSchema.safeParse({
        name: "A",
        email: "bad-email",
        password: "short",
      }).success,
      false
    );
    assert.equal(
      loginSchema.safeParse({ email: "a@b.ma", password: "secret" }).success,
      true
    );
  });

  it("validates vendor application and blocks unsafe URLs or missing confirmations", () => {
    const valid = {
      storeName: "تعاونية أمل سوس",
      kind: "COOPERATIVE",
      contactName: "فاطمة الزهراء",
      whatsappPhone: "06 12 34 56 78",
      city: "تارودانت",
      region: "سوس ماسة",
      primaryCategorySlug: "natural-oils",
      productCountEstimate: 6,
      priceRangeNote: "من 90 إلى 240 درهم",
      story: "ننتج زيت الأركان الغذائي والتجميلي بطريقة تقليدية.",
      sampleMediaUrl: "https://example.com/photos",
      sellerConfirmations: {
        hasRealStock: true,
        hasClearPricing: true,
        hasRealPhotos: true,
        canReplyWithin24h: true,
        understandsManualVerification: true,
      },
    };

    assert.equal(vendorApplySchema.safeParse(valid).success, true);
    assert.equal(
      vendorApplySchema.safeParse({
        ...valid,
        sampleMediaUrl: "javascript:alert(1)",
      }).success,
      false
    );
    assert.equal(
      vendorApplySchema.safeParse({
        ...valid,
        sellerConfirmations: { ...valid.sellerConfirmations, hasRealStock: false },
      }).success,
      false
    );
  });

  it("validates COD order creation without accepting negative or empty items", () => {
    assert.equal(
      createOrderSchema.safeParse({
        customerName: "سعيد",
        customerPhone: "0612345678",
        shippingCity: "مراكش",
        shippingAddr: "حي جليز، قرب المحطة",
        items: [{ productId: "prod_1", quantity: 2 }],
      }).success,
      true
    );
    assert.equal(
      createOrderSchema.safeParse({
        customerName: "سعيد",
        customerPhone: "0612345678",
        shippingCity: "مراكش",
        shippingAddr: "حي جليز، قرب المحطة",
        items: [],
      }).success,
      false
    );
  });

  it("validates admin store update & checklist gating", () => {
    assert.equal(adminStoreUpdateSchema.safeParse({}).success, false);
    assert.equal(
      adminStoreUpdateSchema.safeParse({ status: "IN_REVIEW" }).success,
      true
    );
    assert.equal(
      adminStoreUpdateSchema.safeParse({
        checklist: { "unknown-key": true },
      }).success,
      false
    );
    assert.equal(
      adminStoreApproveSchema.safeParse({ decision: "APPROVED" }).success,
      true
    );

    const incomplete = mergeVerificationChecklist({}, { "real-available-product": true });
    assert.equal(evaluateChecklistForApproval(incomplete).allRequiredDone, false);

    const completePatch = Object.fromEntries(
      FIELD_VERIFICATION_CHECKLIST.filter((i) => i.requiredForApproval).map(
        (i) => [i.id, true]
      )
    );
    const complete = mergeVerificationChecklist(incomplete, completePatch);
    assert.equal(evaluateChecklistForApproval(complete).allRequiredDone, true);
  });
});
