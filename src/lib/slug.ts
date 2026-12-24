import { randomBytes } from "crypto";

/**
 * توليد معرّف رابط (slug) آمن ومناسب للروابط العربية/اللاتينية مع لاحقة قصيرة عشوائية
 * لضمان عدم التصادم داخل جدول Store.slug.
 */
export function buildStoreSlug(storeName: string): string {
  const ascii = storeName
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

  const suffix = randomBytes(3).toString("hex");
  return ascii ? `${ascii}-${suffix}` : `store-${suffix}`;
}

export function buildProductSlug(title: string): string {
  const ascii = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

  const suffix = randomBytes(3).toString("hex");
  return ascii ? `${ascii}-${suffix}` : `product-${suffix}`;
}

export function buildReferenceCode(prefix: "APP" | "ORD"): string {
  const year = new Date().getUTCFullYear();
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${year}-${suffix}`;
}
