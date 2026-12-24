import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS, SAMPLE_STORES } from "./sample-data";
import type { Category, Product, Store } from "./types";

/**
 * طبقة قراءة البيانات (Repository / Queries Layer).
 * في الخطوة التالية سيتم استبدال المصدر هنا بـ Prisma + PostgreSQL دون تعديل واجهات الصفحات.
 */
export function getCategories(): Category[] {
  return SAMPLE_CATEGORIES;
}

export function getStores(): Store[] {
  return SAMPLE_STORES;
}

export function getStoreBySlug(slug: string): Store | undefined {
  return SAMPLE_STORES.find((store) => store.slug === slug);
}

export function getProducts(): Product[] {
  return SAMPLE_PRODUCTS;
}

export function getProductBySlug(slug: string): Product | undefined {
  return SAMPLE_PRODUCTS.find((product) => product.slug === slug);
}

export function getProductsByStore(storeSlug: string): Product[] {
  return SAMPLE_PRODUCTS.filter((product) => product.storeSlug === storeSlug);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return SAMPLE_CATEGORIES.find((category) => category.slug === slug);
}
