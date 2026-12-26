import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createVendorProductSchema,
  updateVendorOrderStatusSchema,
  updateVendorProductSchema,
} from "../src/lib/validation";
import { canTransitionOrderStatus } from "../src/modules/orders/status-transitions";
import { isOrderMultiVendor } from "../src/modules/orders/vendor-orders";
import { resolveUpdatedProductStatus } from "../src/modules/catalog/product-review";

describe("Vendor API — Product Zod validation", () => {
  it("accepts a valid vendor product payload with up to 2 decimal places", () => {
    const result = createVendorProductSchema.safeParse({
      storeId: "store_123",
      categorySlug: "natural-oils",
      title: "زيت أركان تجميلي نقي",
      shortSubtitle: "عصر بارد من تعاونية نسائية",
      description: "زيت أركان طبيعي 100% معبأ في قارورة زجاجية داكنة للحفظ.",
      originNote: "تارودانت — سوس ماسة",
      priceMad: 145.5,
      unitLabel: "100 مل",
      stock: 15,
      imageUrl: "https://example.com/argan.jpg",
    });
    assert.equal(result.success, true);
  });

  it("rejects negative stock, >2 decimal prices, and unsafe image URLs", () => {
    const base = {
      storeId: "store_123",
      categorySlug: "natural-oils",
      title: "زيت أركان",
      shortSubtitle: "عصر بارد",
      description: "وصف كامل للمنتج يفوق خمسة عشر حرفاً.",
      originNote: "تارودانت",
      priceMad: 100.125,
      unitLabel: "100 مل",
      stock: 5,
    };

    assert.equal(createVendorProductSchema.safeParse(base).success, false);
    assert.equal(
      createVendorProductSchema.safeParse({ ...base, priceMad: 100, stock: -1 })
        .success,
      false
    );
    assert.equal(
      createVendorProductSchema.safeParse({
        ...base,
        priceMad: 100,
        imageUrl: "javascript:alert(1)",
      }).success,
      false
    );
  });

  it("requires at least one field on update and rejects PUBLISHED self-promotion", () => {
    assert.equal(updateVendorProductSchema.safeParse({}).success, false);
    assert.equal(
      updateVendorProductSchema.safeParse({ stock: 12 }).success,
      true
    );
    assert.equal(
      updateVendorProductSchema.safeParse({ status: "PUBLISHED" }).success,
      false
    );
    assert.equal(
      updateVendorOrderStatusSchema.safeParse({ status: "PREPARING" }).success,
      true
    );
  });
});

describe("Orders — Role-based status transitions", () => {
  it("allows VENDOR only CONFIRMED -> PREPARING -> SHIPPED", () => {
    assert.equal(
      canTransitionOrderStatus({
        role: "VENDOR",
        fromStatus: "CONFIRMED",
        toStatus: "PREPARING",
      }),
      true
    );
    assert.equal(
      canTransitionOrderStatus({
        role: "VENDOR",
        fromStatus: "PREPARING",
        toStatus: "SHIPPED",
      }),
      true
    );
    assert.equal(
      canTransitionOrderStatus({
        role: "VENDOR",
        fromStatus: "PENDING_CONFIRMATION",
        toStatus: "CONFIRMED",
      }),
      false
    );
    assert.equal(
      canTransitionOrderStatus({
        role: "VENDOR",
        fromStatus: "SHIPPED",
        toStatus: "DELIVERED",
      }),
      false
    );
    assert.equal(
      canTransitionOrderStatus({
        role: "VENDOR",
        fromStatus: "PREPARING",
        toStatus: "CANCELLED",
      }),
      false
    );
  });

  it("allows ADMIN controlled full workflow and blocks terminal state changes", () => {
    assert.equal(
      canTransitionOrderStatus({
        role: "ADMIN",
        fromStatus: "PENDING_CONFIRMATION",
        toStatus: "CONFIRMED",
      }),
      true
    );
    assert.equal(
      canTransitionOrderStatus({
        role: "SUPER_ADMIN",
        fromStatus: "SHIPPED",
        toStatus: "DELIVERED",
      }),
      true
    );
    assert.equal(
      canTransitionOrderStatus({
        role: "ADMIN",
        fromStatus: "DELIVERED",
        toStatus: "CANCELLED",
      }),
      false
    );
    assert.equal(
      canTransitionOrderStatus({
        role: "CUSTOMER",
        fromStatus: "CONFIRMED",
        toStatus: "PREPARING",
      }),
      false
    );
  });
});

describe("Products — Re-review on vendor edits", () => {
  it("keeps PUBLISHED product live when VENDOR only updates stock", () => {
    assert.equal(
      resolveUpdatedProductStatus({
        role: "VENDOR",
        currentStatus: "PUBLISHED",
        input: { stock: 25 },
      }),
      "PUBLISHED"
    );
  });

  it("reverts PUBLISHED product to PENDING_REVIEW when VENDOR edits price or content", () => {
    assert.equal(
      resolveUpdatedProductStatus({
        role: "VENDOR",
        currentStatus: "PUBLISHED",
        input: { priceMad: 199.99 },
      }),
      "PENDING_REVIEW"
    );
    assert.equal(
      resolveUpdatedProductStatus({
        role: "VENDOR",
        currentStatus: "PUBLISHED",
        input: { title: "عنوان جديد غير مراجع" },
      }),
      "PENDING_REVIEW"
    );
    assert.equal(
      resolveUpdatedProductStatus({
        role: "VENDOR",
        currentStatus: "PUBLISHED",
        input: { originNote: "ادعاء مصدر جديد" },
      }),
      "PENDING_REVIEW"
    );
  });

  it("respects explicit ARCHIVED/DRAFT choice and keeps ADMIN edits PUBLISHED", () => {
    assert.equal(
      resolveUpdatedProductStatus({
        role: "VENDOR",
        currentStatus: "PUBLISHED",
        input: { priceMad: 120, status: "ARCHIVED" },
      }),
      "ARCHIVED"
    );
    assert.equal(
      resolveUpdatedProductStatus({
        role: "ADMIN",
        currentStatus: "PUBLISHED",
        input: { priceMad: 150 },
      }),
      "PUBLISHED"
    );
  });
});

describe("Vendor Orders — isOrderMultiVendor detection", () => {
  it("flags vendor order as multi-vendor only when hidden items from another owner exist", () => {
    // بائع بمتجر واحد وعنصرين من متجره فقط
    assert.equal(
      isOrderMultiVendor({
        isAdmin: false,
        totalOrderItems: 2,
        visibleOrderItems: 2,
        visibleStoreIds: ["store-a", "store-a"],
      }),
      false
    );

    // نفس البائع يملك متجرين ضمن نفس الطلب دون أي بائع آخر
    assert.equal(
      isOrderMultiVendor({
        isAdmin: false,
        totalOrderItems: 2,
        visibleOrderItems: 2,
        visibleStoreIds: ["store-a", "store-b"],
      }),
      false
    );

    // طلب يحتوي عنصراً إضافياً يخص بائعاً آخر
    assert.equal(
      isOrderMultiVendor({
        isAdmin: false,
        totalOrderItems: 3,
        visibleOrderItems: 2,
        visibleStoreIds: ["store-a", "store-a"],
      }),
      true
    );
  });

  it("flags admin order as multi-vendor when multiple distinct storeIds are present", () => {
    assert.equal(
      isOrderMultiVendor({
        isAdmin: true,
        totalOrderItems: 2,
        visibleOrderItems: 2,
        visibleStoreIds: ["store-a", "store-b"],
      }),
      true
    );
    assert.equal(
      isOrderMultiVendor({
        isAdmin: true,
        totalOrderItems: 2,
        visibleOrderItems: 2,
        visibleStoreIds: ["store-a", "store-a"],
      }),
      false
    );
  });
});
