import { z } from "zod";
import { FIELD_VERIFICATION_CHECKLIST } from "@/modules/vendor-onboarding/checklist";
import { MOROCCAN_REGIONS } from "@/modules/vendor-onboarding/types";

/**
 * مخططات التحقق من المدخلات باستخدام Zod (Server-Side Validation).
 * تُستعمل قبل أي قراءة أو كتابة في قاعدة البيانات PostgreSQL.
 */

export const STORE_STATUS_VALUES = [
  "PENDING",
  "IN_REVIEW",
  "NEEDS_INFO",
  "APPROVED",
  "REJECTED",
] as const;

export const SELLER_KIND_VALUES = ["COOPERATIVE", "ARTISAN"] as const;

const KNOWN_CHECKLIST_IDS = new Set(
  FIELD_VERIFICATION_CHECKLIST.map((item) => item.id)
);

export const moroccanPhoneSchema = z
  .string()
  .trim()
  .min(9, "المرجو إدخال رقم هاتف صحيح.")
  .max(24, "رقم الهاتف طويل جداً.")
  .refine(
    (value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 9 && digits.length <= 15;
    },
    { message: "المرجو إدخال رقم هاتف أو واتساب صحيح (مثال: 06 00 00 00 00)." }
  );

export const optionalSafeHttpUrlSchema = z
  .string()
  .trim()
  .max(500, "الرابط طويل جداً.")
  .refine(
    (value) => {
      if (!value) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "الرابط يجب أن يبدأ بـ https:// أو http://." }
  );

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "الاسم يجب أن يتكون من حرفين على الأقل.")
    .max(120, "الاسم طويل جداً."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("صيغة البريد الإلكتروني غير صحيحة.")
    .max(180),
  password: z
    .string()
    .min(8, "كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.")
    .max(128, "كلمة المرور طويلة جداً."),
  phone: moroccanPhoneSchema.optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("صيغة البريد الإلكتروني غير صحيحة.")
    .max(180),
  password: z.string().min(1, "المرجو إدخال كلمة المرور.").max(128),
});

export const vendorApplySchema = z.object({
  storeName: z
    .string()
    .trim()
    .min(3, "المرجو إدخال اسم التعاونية أو الورشة (3 أحرف على الأقل).")
    .max(120, "اسم المتجر طويل جداً."),
  kind: z.enum(SELLER_KIND_VALUES, {
    message: "نوع النشاط يجب أن يكون تعاونية أو حرفي.",
  }),
  contactName: z
    .string()
    .trim()
    .min(3, "المرجو إدخال اسم الشخص المسؤول عن تأكيد الطلبات.")
    .max(120),
  whatsappPhone: moroccanPhoneSchema,
  city: z
    .string()
    .trim()
    .min(2, "المرجو تحديد المدينة أو الجماعة.")
    .max(80),
  region: z.enum(MOROCCAN_REGIONS, {
    message: "الجهة المحددة غير معروفة.",
  }),
  primaryCategorySlug: z
    .string()
    .trim()
    .min(2, "المرجو اختيار التصنيف الأساسي.")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "معرّف التصنيف غير صالح."),
  productCountEstimate: z.coerce
    .number()
    .int("عدد المنتجات يجب أن يكون عدداً صحيحاً.")
    .min(1, "عدد المنتجات يجب أن يكون 1 على الأقل.")
    .max(500, "الحد الأقصى للتقدير الأولي هو 500 منتج."),
  priceRangeNote: z.string().trim().max(160).optional().default(""),
  story: z
    .string()
    .trim()
    .min(15, "أضف وصفاً مختصراً للمنتجات وطريقة الصنع (15 حرفاً على الأقل).")
    .max(2000, "الوصف طويل جداً."),
  sampleMediaUrl: optionalSafeHttpUrlSchema.optional().default(""),
  sellerConfirmations: z.object({
    hasRealStock: z.literal(true, {
      message: "يجب تأكيد توفر المنتجات فعلياً.",
    }),
    hasClearPricing: z.literal(true, {
      message: "يجب تأكيد وضوح الأسعار والوحدات.",
    }),
    hasRealPhotos: z.literal(true, {
      message: "يجب تأكيد توفر صور حقيقية للمنتجات.",
    }),
    canReplyWithin24h: z.literal(true, {
      message: "يجب تأكيد القدرة على الرد خلال 24 ساعة.",
    }),
    understandsManualVerification: z.literal(true, {
      message: "يجب تأكيد العلم بآلية التحقق اليدوي من الادعاءات والشهادات.",
    }),
  }),
});

export const storeStatusSchema = z.enum(STORE_STATUS_VALUES);

export const checklistRecordSchema = z
  .record(z.string(), z.boolean())
  .refine(
    (obj) => Object.keys(obj).every((key) => KNOWN_CHECKLIST_IDS.has(key)),
    { message: "توجد مفاتيح غير معروفة في قائمة التحقق الميدانية." }
  );

export const adminStoreUpdateSchema = z
  .object({
    status: storeStatusSchema.optional(),
    checklist: checklistRecordSchema.optional(),
    adminNotes: z.string().trim().max(2000).optional(),
  })
  .refine(
    (data) =>
      data.status !== undefined ||
      data.checklist !== undefined ||
      data.adminNotes !== undefined,
    { message: "يجب إرسال حقل واحد على الأقل للتحديث." }
  );

export const adminStoreApproveSchema = z.object({
  decision: z
    .enum(["APPROVED", "REJECTED", "NEEDS_INFO", "IN_REVIEW"])
    .default("APPROVED"),
  adminNotes: z.string().trim().max(2000).optional(),
  checklist: checklistRecordSchema.optional(),
});

export const createOrderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "المرجو إدخال الاسم الكامل للمستلم.")
    .max(120),
  customerPhone: moroccanPhoneSchema,
  shippingCity: z
    .string()
    .trim()
    .min(2, "المرجو تحديد مدينة التوصيل.")
    .max(80),
  shippingAddr: z
    .string()
    .trim()
    .min(5, "المرجو إدخال عنوان التوصيل (الحي / الشارع / معلم قريب).")
    .max(300),
  customerNotes: z.string().trim().max(500).optional().default(""),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1, "معرّف المنتج مطلوب.").max(100),
        quantity: z.coerce
          .number()
          .int("الكمية يجب أن تكون عدداً صحيحاً.")
          .min(1, "الكمية يجب أن تكون 1 على الأقل.")
          .max(20, "الحد الأقصى للكمية من نفس المنتج في الطلب الواحد هو 20."),
      })
    )
    .min(1, "السلة فارغة — يجب إضافة منتج واحد على الأقل.")
    .max(25, "لا يمكن أن يتجاوز الطلب 25 منتجاً مختلفاً."),
});

export const productFilterQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
});

export const PRODUCT_STATUS_VALUES = [
  "DRAFT",
  "PENDING_REVIEW",
  "PUBLISHED",
  "ARCHIVED",
] as const;

export const createVendorProductSchema = z.object({
  storeId: z.string().trim().min(1, "معرّف المتجر مطلوب.").max(100),
  categorySlug: z
    .string()
    .trim()
    .min(2, "المرجو اختيار التصنيف.")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "معرّف التصنيف غير صالح."),
  title: z
    .string()
    .trim()
    .min(3, "عنوان المنتج يجب أن يتكون من 3 أحرف على الأقل.")
    .max(140),
  shortSubtitle: z
    .string()
    .trim()
    .min(3, "أضف وصفاً قصيراً للمنتج.")
    .max(180),
  description: z
    .string()
    .trim()
    .min(15, "وصف المنتج يجب أن يتكون من 15 حرفاً على الأقل.")
    .max(3000),
  originNote: z.string().trim().min(2, "اذكر مصدر المنتج أو منطقته.").max(160),
  priceMad: z.coerce
    .number()
    .finite("السعر غير صالح.")
    .positive("السعر يجب أن يكون أكبر من 0.")
    .max(100000, "السعر يتجاوز الحد المسموح به في النسخة الأولى.")
    .refine(
      (val) => Math.abs(val * 100 - Math.round(val * 100)) < 1e-6,
      { message: "السعر يجب أن لا يتجاوز منزلتين عشريتين." }
    ),
  unitLabel: z
    .string()
    .trim()
    .min(1, "حدد الوحدة (مثل: 100 مل، 500 غ، قطعة).")
    .max(60),
  stock: z.coerce
    .number()
    .int("المخزون يجب أن يكون عدداً صحيحاً.")
    .min(0, "المخزون لا يمكن أن يكون سالباً.")
    .max(100000),
  imageUrl: optionalSafeHttpUrlSchema.optional().default(""),
  imageAlt: z.string().trim().max(180).optional().default(""),
});

export const updateVendorProductSchema = z
  .object({
    title: z.string().trim().min(3).max(140).optional(),
    shortSubtitle: z.string().trim().min(3).max(180).optional(),
    description: z.string().trim().min(15).max(3000).optional(),
    originNote: z.string().trim().min(2).max(160).optional(),
    priceMad: z.coerce
      .number()
      .finite("السعر غير صالح.")
      .positive("السعر يجب أن يكون أكبر من 0.")
      .max(100000)
      .refine(
        (val) => Math.abs(val * 100 - Math.round(val * 100)) < 1e-6,
        { message: "السعر يجب أن لا يتجاوز منزلتين عشريتين." }
      )
      .optional(),
    unitLabel: z.string().trim().min(1).max(60).optional(),
    stock: z.coerce.number().int().min(0).max(100000).optional(),
    status: z.enum(["DRAFT", "PENDING_REVIEW", "ARCHIVED"]).optional(),
  })
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    { message: "يجب إرسال حقل واحد على الأقل للتحديث." }
  );

export const updateVendorOrderStatusSchema = z.object({
  status: z.enum([
    "CONFIRMED",
    "PREPARING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
  ]),
  note: z.string().trim().max(500).optional(),
});

export const adminProductUpdateSchema = z
  .object({
    status: z.enum(PRODUCT_STATUS_VALUES).optional(),
    featured: z.boolean().optional(),
    note: z.string().trim().max(500).optional(),
  })
  .refine(
    (data) => data.status !== undefined || data.featured !== undefined,
    { message: "يجب تحديد الحالة الجديدة أو خيار الإبراز (featured) للتحديث." }
  );

export const presignProductImageSchema = z.object({
  storeId: z.string().trim().min(1, "معرّف المتجر مطلوب.").max(100),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"], {
    message: "نوع الصورة غير مدعوم. يُسمح فقط بصيغ JPG وPNG وWebP.",
  }),
  sizeBytes: z.coerce
    .number()
    .int("حجم الملف يجب أن يكون عدداً صحيحاً بالبايت.")
    .min(1, "الملف فارغ أو غير صالح.")
    .max(5 * 1024 * 1024, "حجم الصورة يجب أن لا يتجاوز 5 ميغابايت."),
  fileName: z.string().trim().max(160).optional().default(""),
});


