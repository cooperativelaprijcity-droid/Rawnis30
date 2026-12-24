import { Prisma, PrismaClient } from "@prisma/client";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_PRODUCTS,
  SAMPLE_STORES,
} from "../src/modules/catalog/sample-data";
import {
  SAMPLE_AUDIT_LOG,
  SAMPLE_VENDOR_APPLICATIONS,
} from "../src/modules/vendor-onboarding/sample-applications";

const prisma = new PrismaClient();

function slugifyDemo(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * سكريبت تعبئة تجريبي (Idempotent Demo Seed).
 * لا يضيف أي كلمات مرور أو أرقام هواتف حقيقية.
 * جميع السجلات موسومة بـ isDemo: true للتمييز الواضح.
 */
async function main() {
  console.log("Seeding Rawnis30 demo database...");

  // 1) التصنيفات
  const categoryIdBySlug = new Map<string, string>();
  for (let i = 0; i < SAMPLE_CATEGORIES.length; i += 1) {
    const cat = SAMPLE_CATEGORIES[i];
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        nameAr: cat.nameAr,
        nameFr: cat.nameFr,
        description: cat.description,
        sortOrder: i,
      },
      create: {
        slug: cat.slug,
        nameAr: cat.nameAr,
        nameFr: cat.nameFr,
        description: cat.description,
        sortOrder: i,
      },
    });
    categoryIdBySlug.set(cat.slug, saved.id);
  }

  // 2) المتاجر التجريبية المعروضة في السوق (APPROVED demo stores)
  const storeIdBySlug = new Map<string, string>();
  for (let i = 0; i < SAMPLE_STORES.length; i += 1) {
    const store = SAMPLE_STORES[i];
    const referenceCode = `STORE-DEMO-${String(i + 1).padStart(3, "0")}`;
    const saved = await prisma.store.upsert({
      where: { slug: store.slug },
      update: {
        name: store.name,
        kind: store.kind,
        city: store.city,
        region: store.region,
        foundedNote: store.foundedNote,
        story: store.story,
        craftMethod: store.craftMethod,
        isDemo: true,
      },
      create: {
        referenceCode,
        slug: store.slug,
        name: store.name,
        kind: store.kind,
        status: "APPROVED",
        city: store.city,
        region: store.region,
        foundedNote: store.foundedNote,
        story: store.story,
        craftMethod: store.craftMethod,
        isDemo: true,
      },
    });
    storeIdBySlug.set(store.slug, saved.id);
  }

  // 3) المنتجات التجريبية وصورها
  for (const product of SAMPLE_PRODUCTS) {
    const storeId = storeIdBySlug.get(product.storeSlug);
    const categoryId = categoryIdBySlug.get(product.categorySlug);
    if (!storeId || !categoryId) continue;

    const savedProduct = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        title: product.title,
        shortSubtitle: product.shortSubtitle,
        description: product.description,
        originNote: product.originNote,
        priceMad: new Prisma.Decimal(product.priceMad.toFixed(2)),
        unitLabel: product.unitLabel,
        stock: product.stock,
        featured: product.featured,
        status: "PUBLISHED",
        isDemo: true,
        storeId,
        categoryId,
      },
      create: {
        slug: product.slug,
        title: product.title,
        shortSubtitle: product.shortSubtitle,
        description: product.description,
        originNote: product.originNote,
        priceMad: new Prisma.Decimal(product.priceMad.toFixed(2)),
        unitLabel: product.unitLabel,
        stock: product.stock,
        featured: product.featured,
        status: "PUBLISHED",
        isDemo: true,
        storeId,
        categoryId,
      },
    });

    const existingImages = await prisma.productImage.count({
      where: { productId: savedProduct.id },
    });
    if (existingImages === 0) {
      await prisma.productImage.create({
        data: {
          productId: savedProduct.id,
          url: product.imageUrl,
          alt: product.imageAlt,
          sortOrder: 0,
        },
      });
    }
  }

  // 4) طلبات انضمام تجريبية لمراجعة /admin
  for (const app of SAMPLE_VENDOR_APPLICATIONS) {
    const slug = `vendor-${slugifyDemo(app.referenceCode)}`;
    await prisma.store.upsert({
      where: { referenceCode: app.referenceCode },
      update: {
        name: app.storeName,
        kind: app.kind,
        status: app.status,
        contactName: app.contactName,
        whatsappPhone: app.whatsappPhone,
        city: app.city,
        region: app.region,
        primaryCategorySlug: app.primaryCategorySlug,
        productCountEstimate: app.productCountEstimate,
        priceRangeNote: app.priceRangeNote,
        story: app.story,
        sampleMediaUrl: app.sampleMediaUrl || null,
        sellerConfirmations: app.sellerConfirmations,
        verificationChecklist: app.checklist,
        adminNotes: app.adminNotes || null,
        isDemo: true,
      },
      create: {
        referenceCode: app.referenceCode,
        slug,
        name: app.storeName,
        kind: app.kind,
        status: app.status,
        contactName: app.contactName,
        whatsappPhone: app.whatsappPhone,
        city: app.city,
        region: app.region,
        primaryCategorySlug: app.primaryCategorySlug,
        productCountEstimate: app.productCountEstimate,
        priceRangeNote: app.priceRangeNote,
        story: app.story,
        sampleMediaUrl: app.sampleMediaUrl || null,
        sellerConfirmations: app.sellerConfirmations,
        verificationChecklist: app.checklist,
        adminNotes: app.adminNotes || null,
        isDemo: true,
      },
    });
  }

  // 5) سجل عمليات تجريبي (يُضاف فقط إن كان الجدول فارغاً)
  const existingAudits = await prisma.auditLog.count();
  if (existingAudits === 0) {
    for (const entry of SAMPLE_AUDIT_LOG) {
      await prisma.auditLog.create({
        data: {
          actorLabel: entry.actorLabel,
          action: entry.action,
          entityType: "Store",
          entityId: entry.applicationId,
          fromStatus: entry.fromStatus,
          toStatus: entry.toStatus,
          note: entry.note,
        },
      });
    }
  }

  console.log("Rawnis30 demo seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
