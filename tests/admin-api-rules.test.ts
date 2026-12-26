import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { adminProductUpdateSchema } from "../src/lib/validation";

describe("Admin API — Product moderation Zod validation", () => {
  it("accepts publishing, archiving, or featuring a product", () => {
    const publish = adminProductUpdateSchema.safeParse({
      status: "PUBLISHED",
      note: "تم التحقق من الصور والسعر.",
    });
    assert.equal(publish.success, true);

    const featureOnly = adminProductUpdateSchema.safeParse({
      featured: true,
    });
    assert.equal(featureOnly.success, true);

    const both = adminProductUpdateSchema.safeParse({
      status: "ARCHIVED",
      featured: false,
    });
    assert.equal(both.success, true);
  });

  it("rejects empty payload and invalid product status", () => {
    const empty = adminProductUpdateSchema.safeParse({});
    assert.equal(empty.success, false);

    const noteOnly = adminProductUpdateSchema.safeParse({
      note: "ملاحظة فقط دون تغيير",
    });
    assert.equal(noteOnly.success, false);

    const invalidStatus = adminProductUpdateSchema.safeParse({
      status: "APPROVED",
    });
    assert.equal(invalidStatus.success, false);
  });
});
