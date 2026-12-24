import { getPrismaClient, isDatabaseConfigured } from "@/lib/prisma";
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS, SAMPLE_STORES } from "./sample-data";
import type { Category, Product, Store } from "./types";

/**
 * طبقة قراءة البيانات (Repository / Queries Layer).
 * - عند ضبط DATABASE_URL: تقرأ مباشرة من PostgreSQL عبر Prisma.
 * - عند غياب DATABASE_URL (وضع العرض التجريبي): تعود تلقائياً إلى sample-data.ts
 *   حتى يبقى التطبيق قابلاً للتشغيل والبناء بتكلفة 0 درهم دون كسر أي صفحة.
 */

function mapStoreRecord(record: {
  slug: string;
  name: string;
  kind: "COOPERATIVE" | "ARTISAN";
  city: string;
  region: string;
  foundedNote: string | null;
  story: string;
  craftMethod: string | null;
  isDemo: boolean;
}): Store {
  return {
    slug: record.slug,
    name: record.name,
    kind: record.kind,
    city: record.city,
    region: record.region,
    foundedNote: record.foundedNote ?? "",
    story: record.story,
    craftMethod: record.craftMethod ?? "",
    isDemo: record.isDemo,
  };
}

export async function getCategories(): Promise<Category[]> {
  if (!isDatabaseConfigured()) return SAMPLE_CATEGORIES;

  try {
    const prisma = getPrismaClient();
    const rows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { nameAr: "asc" }],
    });
    if (rows.length === 0) return SAMPLE_CATEGORIES;

    return rows.map((row) => ({
      slug: row.slug,
      nameAr: row.nameAr,
      nameFr: row.nameFr,
      description: row.description,
    }));
  } catch (error) {
    console.warn("Falling back to sample categories:", error);
    return SAMPLE_CATEGORIES;
  }
}

export async function getStores(): Promise<Store[]> {
  if (!isDatabaseConfigured()) return SAMPLE_STORES;

  try {
    const prisma = getPrismaClient();
    const rows = await prisma.store.findMany({
      where: { status: "APPROVED" },
      orderBy: { createdAt: "asc" },
    });
    if (rows.length === 0) return SAMPLE_STORES;

    return rows.map(mapStoreRecord);
  } catch (error) {
    console.warn("Falling back to sample stores:", error);
    return SAMPLE_STORES;
  }
}

export async function getStoreBySlug(slug: string): Promise<Store | undefined> {
  if (!isDatabaseConfigured()) {
    return SAMPLE_STORES.find((store) => store.slug === slug);
  }

  try {
    const prisma = getPrismaClient();
    const row = await prisma.store.findFirst({
      where: { slug, status: "APPROVED" },
    });
    if (!row) return undefined;
    return mapStoreRecord(row);
  } catch (error) {
    console.warn("Falling back to sample store lookup:", error);
    return SAMPLE_STORES.find((store) => store.slug === slug);
  }
}

export async function getProducts(): Promise<Product[]> {
  if (!isDatabaseConfigured()) return SAMPLE_PRODUCTS;

  try {
    const prisma = getPrismaClient();
    const rows = await prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        store: { status: "APPROVED" },
      },
      include: {
        category: { select: { slug: true } },
        store: { select: { slug: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
      orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
    });
    if (rows.length === 0) return SAMPLE_PRODUCTS;

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      shortSubtitle: row.shortSubtitle,
      description: row.description,
      originNote: row.originNote,
      priceMad: Number(row.priceMad),
      unitLabel: row.unitLabel,
      stock: row.stock,
      categorySlug: row.category.slug,
      storeSlug: row.store.slug,
      imageUrl: row.images[0]?.url ?? "/images/hero-craft.jpg",
      imageAlt: row.images[0]?.alt ?? row.title,
      featured: row.featured,
      isDemo: row.isDemo,
    }));
  } catch (error) {
    console.warn("Falling back to sample products:", error);
    return SAMPLE_PRODUCTS;
  }
}

export async function getProductBySlug(
  slug: string
): Promise<Product | undefined> {
  if (!isDatabaseConfigured()) {
    return SAMPLE_PRODUCTS.find((product) => product.slug === slug);
  }

  try {
    const prisma = getPrismaClient();
    const row = await prisma.product.findFirst({
      where: {
        slug,
        status: "PUBLISHED",
        store: { status: "APPROVED" },
      },
      include: {
        category: { select: { slug: true } },
        store: { select: { slug: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
    });
    if (!row) return undefined;

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      shortSubtitle: row.shortSubtitle,
      description: row.description,
      originNote: row.originNote,
      priceMad: Number(row.priceMad),
      unitLabel: row.unitLabel,
      stock: row.stock,
      categorySlug: row.category.slug,
      storeSlug: row.store.slug,
      imageUrl: row.images[0]?.url ?? "/images/hero-craft.jpg",
      imageAlt: row.images[0]?.alt ?? row.title,
      featured: row.featured,
      isDemo: row.isDemo,
    };
  } catch (error) {
    console.warn("Falling back to sample product lookup:", error);
    return SAMPLE_PRODUCTS.find((product) => product.slug === slug);
  }
}

export async function getProductsByStore(storeSlug: string): Promise<Product[]> {
  if (!isDatabaseConfigured()) {
    return SAMPLE_PRODUCTS.filter((product) => product.storeSlug === storeSlug);
  }

  try {
    const prisma = getPrismaClient();
    const rows = await prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        store: { slug: storeSlug, status: "APPROVED" },
      },
      include: {
        category: { select: { slug: true } },
        store: { select: { slug: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
      orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      shortSubtitle: row.shortSubtitle,
      description: row.description,
      originNote: row.originNote,
      priceMad: Number(row.priceMad),
      unitLabel: row.unitLabel,
      stock: row.stock,
      categorySlug: row.category.slug,
      storeSlug: row.store.slug,
      imageUrl: row.images[0]?.url ?? "/images/hero-craft.jpg",
      imageAlt: row.images[0]?.alt ?? row.title,
      featured: row.featured,
      isDemo: row.isDemo,
    }));
  } catch (error) {
    console.warn("Falling back to sample store products:", error);
    return SAMPLE_PRODUCTS.filter((product) => product.storeSlug === storeSlug);
  }
}

export async function getCategoryBySlug(
  slug: string
): Promise<Category | undefined> {
  if (!isDatabaseConfigured()) {
    return SAMPLE_CATEGORIES.find((category) => category.slug === slug);
  }

  try {
    const prisma = getPrismaClient();
    const row = await prisma.category.findUnique({ where: { slug } });
    if (!row) return undefined;
    return {
      slug: row.slug,
      nameAr: row.nameAr,
      nameFr: row.nameFr,
      description: row.description,
    };
  } catch (error) {
    console.warn("Falling back to sample category lookup:", error);
    return SAMPLE_CATEGORIES.find((category) => category.slug === slug);
  }
}
