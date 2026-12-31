import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_LOCALE,
  detectDeviceLocale,
  getOppositeLocale,
  isValidLocale,
  LOCALE_META,
  normalizeLocale,
} from "../src/modules/i18n/config";
import { DICTIONARY } from "../src/modules/i18n/dictionary";
import {
  localizeCartItem,
  localizeCategory,
  localizeProduct,
  localizeStore,
} from "../src/modules/i18n/sample-catalog-fr";
import {
  getApplicationStatusMeta,
  localizeCategoryBySlug,
  localizeChecklistItem,
  localizeRegion,
} from "../src/modules/i18n/onboarding-fr";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_PRODUCTS,
  SAMPLE_STORES,
} from "../src/modules/catalog/sample-data";
import { FIELD_VERIFICATION_CHECKLIST } from "../src/modules/vendor-onboarding/checklist";
import {
  APPLICATION_STATUS_META,
  MOROCCAN_REGIONS,
} from "../src/modules/vendor-onboarding/types";
import { formatMad } from "../src/lib/format";
import {
  getOrderStatusLabel,
  getProductStatusLabel,
  ORDER_STATUS_META,
  PRODUCT_STATUS_META,
} from "../src/lib/status-labels";

function collectLeafKeys(obj: object, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      keys.push(...collectLeafKeys(value, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

test("i18n config helpers handle defaults, normalization, and direction", () => {
  assert.equal(DEFAULT_LOCALE, "ar");
  assert.equal(isValidLocale("ar"), true);
  assert.equal(isValidLocale("fr"), true);
  assert.equal(isValidLocale("en"), false);
  assert.equal(normalizeLocale("fr-MA"), "fr");
  assert.equal(normalizeLocale("FR"), "fr");
  assert.equal(normalizeLocale("ar-MA"), "ar");
  assert.equal(normalizeLocale(undefined), "ar");
  assert.equal(getOppositeLocale("ar"), "fr");
  assert.equal(getOppositeLocale("fr"), "ar");
  assert.equal(LOCALE_META.ar.dir, "rtl");
  assert.equal(LOCALE_META.fr.dir, "ltr");
});

test("detectDeviceLocale picks the first supported browser language and falls back to ar", () => {
  assert.equal(detectDeviceLocale(["fr-FR", "ar-MA"]), "fr");
  assert.equal(detectDeviceLocale(["en-US", "fr-CA"]), "fr");
  assert.equal(detectDeviceLocale(["en-US", "ar-MA", "fr-FR"]), "ar");
  assert.equal(detectDeviceLocale("fr-MA"), "fr");
  assert.equal(detectDeviceLocale("ar-TN"), "ar");
  assert.equal(detectDeviceLocale(["es-ES", "de-DE"]), "ar");
  assert.equal(detectDeviceLocale([]), "ar");
  assert.equal(detectDeviceLocale(undefined), "ar");
});

test("AR and FR dictionaries have identical key structure", () => {
  const arKeys = collectLeafKeys(DICTIONARY.ar);
  const frKeys = collectLeafKeys(DICTIONARY.fr);
  assert.deepEqual(frKeys, arKeys);
});

test("formatMad switches currency label by locale with Arabic default", () => {
  assert.equal(formatMad(165), "165 د.م.");
  assert.equal(formatMad(165, "ar"), "165 د.م.");
  assert.equal(formatMad(165, "fr"), "165 MAD");
});

test("sample catalog helpers translate demo entries in French and preserve originals", () => {
  const category = SAMPLE_CATEGORIES[0];
  assert.equal(localizeCategory(category, "ar"), category.nameAr);
  assert.equal(localizeCategory(category, "fr"), category.nameFr);

  for (const store of SAMPLE_STORES) {
    const frStore = localizeStore(store, "fr");
    assert.notEqual(frStore.name, store.name);
    assert.equal(localizeStore(store, "ar"), store);
  }

  for (const product of SAMPLE_PRODUCTS) {
    const frProduct = localizeProduct(product, "fr");
    assert.notEqual(frProduct.title, product.title);
    assert.equal(localizeProduct(product, "ar"), product);
  }

  const realProduct = {
    ...SAMPLE_PRODUCTS[0],
    slug: "real-coop-product",
    title: "منتج حقيقي",
    isDemo: false,
  };
  assert.equal(localizeProduct(realProduct, "fr").title, "منتج حقيقي");
});

test("localizeCartItem translates demo cart items bidirectionally between AR and FR", () => {
  const sample = SAMPLE_PRODUCTS[0];
  const sampleStore = SAMPLE_STORES.find((s) => s.slug === sample.storeSlug)!;
  const arCartItem = {
    productId: sample.id,
    slug: sample.slug,
    title: sample.title,
    imageUrl: sample.imageUrl,
    priceMad: sample.priceMad,
    unitLabel: sample.unitLabel,
    storeName: sampleStore.name,
    quantity: 2,
  };

  const frItem = localizeCartItem(arCartItem, "fr");
  assert.notEqual(frItem.title, arCartItem.title);
  assert.notEqual(frItem.storeName, arCartItem.storeName);

  const backToAr = localizeCartItem(frItem, "ar");
  assert.equal(backToAr.title, sample.title);
  assert.equal(backToAr.unitLabel, sample.unitLabel);
  assert.equal(backToAr.storeName, sampleStore.name);

  const realCartItem = {
    ...arCartItem,
    slug: "real-coop-item",
    title: "منتج تعاوني حقيقي",
    storeName: "تعاونية حقيقية",
  };
  assert.equal(localizeCartItem(realCartItem, "fr").title, "منتج تعاوني حقيقي");
});

test("status labels and onboarding helpers expose French translations", () => {
  for (const status of Object.keys(PRODUCT_STATUS_META) as Array<
    keyof typeof PRODUCT_STATUS_META
  >) {
    assert.ok(getProductStatusLabel(status, "ar").length > 0);
    assert.ok(getProductStatusLabel(status, "fr").length > 0);
  }

  for (const status of Object.keys(ORDER_STATUS_META) as Array<
    keyof typeof ORDER_STATUS_META
  >) {
    assert.ok(getOrderStatusLabel(status, "ar").length > 0);
    assert.ok(getOrderStatusLabel(status, "fr").length > 0);
  }

  for (const status of Object.keys(APPLICATION_STATUS_META) as Array<
    keyof typeof APPLICATION_STATUS_META
  >) {
    assert.notEqual(
      getApplicationStatusMeta(status, "fr").label,
      getApplicationStatusMeta(status, "ar").label
    );
  }

  for (const region of MOROCCAN_REGIONS) {
    assert.notEqual(localizeRegion(region, "fr"), region);
    assert.equal(localizeRegion(region, "ar"), region);
  }

  for (const item of FIELD_VERIFICATION_CHECKLIST) {
    const fr = localizeChecklistItem(item, "fr");
    assert.notEqual(fr.label, item.label);
    assert.notEqual(fr.description, item.description);
  }

  assert.equal(
    localizeCategoryBySlug(SAMPLE_CATEGORIES[0].slug, "fallback", "fr"),
    SAMPLE_CATEGORIES[0].nameFr
  );
});
