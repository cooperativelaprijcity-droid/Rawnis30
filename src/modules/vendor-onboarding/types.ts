import type { SellerKind } from "@/modules/catalog/types";

/**
 * حالات طلب انضمام البائع — متوافقة مع تصميم قاعدة البيانات المستقبلي (Store.status).
 */
export type VendorApplicationStatus =
  | "PENDING"
  | "IN_REVIEW"
  | "NEEDS_INFO"
  | "APPROVED"
  | "REJECTED";

export interface FieldChecklistItem {
  id: string;
  label: string;
  description: string;
  requiredForApproval: boolean;
  phaseNote?: string;
}

export interface VendorApplication {
  id: string;
  referenceCode: string;
  storeName: string;
  kind: SellerKind;
  contactName: string;
  whatsappPhone: string;
  city: string;
  region: string;
  primaryCategorySlug: string;
  productCountEstimate: number;
  priceRangeNote: string;
  story: string;
  sampleMediaUrl: string;
  /** إقرارات يختارها البائع بنفسه عند تعبئة النموذج */
  sellerConfirmations: {
    hasRealStock: boolean;
    hasClearPricing: boolean;
    hasRealPhotos: boolean;
    canReplyWithin24h: boolean;
    understandsManualVerification: boolean;
  };
  /** قائمة التحقق الميدانية التي يؤشر عليها المدير أثناء المراجعة */
  checklist: Record<string, boolean>;
  status: VendorApplicationStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export interface AdminAuditEntry {
  id: string;
  applicationId: string;
  storeName: string;
  action: string;
  fromStatus?: VendorApplicationStatus;
  toStatus?: VendorApplicationStatus;
  note: string;
  actorLabel: string;
  createdAt: string;
}

export const APPLICATION_STATUS_META: Record<
  VendorApplicationStatus,
  { label: string; shortLabel: string; badgeClass: string; description: string }
> = {
  PENDING: {
    label: "طلب جديد (قيد الانتظار)",
    shortLabel: "جديد",
    badgeClass: "bg-sand-100 text-ink border-sand-300",
    description: "تم استلام الطلب ولم تبدأ المراجعة الميدانية بعد.",
  },
  IN_REVIEW: {
    label: "قيد المراجعة الميدانية",
    shortLabel: "قيد المراجعة",
    badgeClass: "bg-clay-light text-clay-dark border-clay/30",
    description: "جاري التواصل مع البائع والتحقق من المنتجات والصور.",
  },
  NEEDS_INFO: {
    label: "يحتاج توضيحاً إضافياً",
    shortLabel: "يحتاج توضيح",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-200",
    description: "تنقص صور واضحة أو أسعار نهائية أو تأكيد التوفر.",
  },
  APPROVED: {
    label: "موافقة أولية",
    shortLabel: "مقبول",
    badgeClass: "bg-olive-light text-olive border-olive/30",
    description: "استوفى شروط التحقق الميداني الأساسية للنسخة التجريبية.",
  },
  REJECTED: {
    label: "مرفوض حالياً",
    shortLabel: "مرفوض",
    badgeClass: "bg-red-50 text-red-800 border-red-200",
    description: "لا يستوفي شروط الإطلاق الأولي في الوقت الحالي.",
  },
};

export const MOROCCAN_REGIONS = [
  "طنجة تطوان الحسيمة",
  "الشرق",
  "فاس مكناس",
  "الرباط سلا القنيطرة",
  "بني ملال خنيفرة",
  "الدار البيضاء سطات",
  "مراكش آسفي",
  "درعة تافيلالت",
  "سوس ماسة",
  "كلميم واد نون",
  "العيون الساقية الحمراء",
  "الداخلة وادي الذهب",
] as const;
