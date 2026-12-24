import { createEmptyChecklist } from "./checklist";
import {
  SAMPLE_AUDIT_LOG,
  SAMPLE_VENDOR_APPLICATIONS,
} from "./sample-applications";
import type {
  AdminAuditEntry,
  VendorApplication,
  VendorApplicationStatus,
} from "./types";
import type { SellerKind } from "@/modules/catalog/types";

const APPLICATIONS_KEY = "rawnis30_vendor_applications_v1";
const AUDIT_KEY = "rawnis30_admin_audit_v1";

/**
 * طبقة تخزين محلية مؤقتة (localStorage) للمرحلة التجريبية فقط.
 * ستُستبدل بـ API Routes + Prisma + PostgreSQL مع حماية RBAC في المرحلة التالية.
 */
function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadVendorApplications(): VendorApplication[] {
  if (!canUseStorage()) return SAMPLE_VENDOR_APPLICATIONS;
  try {
    const raw = window.localStorage.getItem(APPLICATIONS_KEY);
    if (!raw) return SAMPLE_VENDOR_APPLICATIONS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as VendorApplication[];
    }
    return SAMPLE_VENDOR_APPLICATIONS;
  } catch {
    return SAMPLE_VENDOR_APPLICATIONS;
  }
}

export function saveVendorApplications(apps: VendorApplication[]) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(apps));
  } catch {
    // تجاهل أخطاء مساحة التخزين في الوضع الخاص
  }
}

export function loadAdminAuditLog(): AdminAuditEntry[] {
  if (!canUseStorage()) return SAMPLE_AUDIT_LOG;
  try {
    const raw = window.localStorage.getItem(AUDIT_KEY);
    if (!raw) return SAMPLE_AUDIT_LOG;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as AdminAuditEntry[];
    }
    return SAMPLE_AUDIT_LOG;
  } catch {
    return SAMPLE_AUDIT_LOG;
  }
}

export function saveAdminAuditLog(entries: AdminAuditEntry[]) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(AUDIT_KEY, JSON.stringify(entries.slice(0, 50)));
  } catch {
    // تجاهل أخطاء مساحة التخزين
  }
}

export interface NewVendorApplicationInput {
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
  sellerConfirmations: VendorApplication["sellerConfirmations"];
}

export function createVendorApplication(
  input: NewVendorApplicationInput
): VendorApplication {
  const existing = loadVendorApplications();
  const now = new Date().toISOString();
  const suffix = String(Math.floor(100 + Math.random() * 900));
  const id = `local-app-${Date.now()}`;
  const referenceCode = `APP-DEMO-${suffix}`;

  const application: VendorApplication = {
    id,
    referenceCode,
    storeName: input.storeName.trim(),
    kind: input.kind,
    contactName: input.contactName.trim(),
    whatsappPhone: input.whatsappPhone.trim(),
    city: input.city.trim(),
    region: input.region,
    primaryCategorySlug: input.primaryCategorySlug,
    productCountEstimate: input.productCountEstimate,
    priceRangeNote: input.priceRangeNote.trim(),
    story: input.story.trim(),
    sampleMediaUrl: input.sampleMediaUrl.trim(),
    sellerConfirmations: input.sellerConfirmations,
    checklist: createEmptyChecklist(),
    status: "PENDING",
    adminNotes: "",
    createdAt: now,
    updatedAt: now,
    isDemo: true,
  };

  saveVendorApplications([application, ...existing]);

  const audit = loadAdminAuditLog();
  const newAudit: AdminAuditEntry = {
    id: `audit-${Date.now()}`,
    applicationId: application.id,
    storeName: application.storeName,
    action: "إنشاء طلب انضمام (محلي)",
    toStatus: "PENDING",
    note: `تم حفظ الطلب محلياً برقم مرجعي ${referenceCode}.`,
    actorLabel: "نموذج البائع (تجريبي)",
    createdAt: now,
  };
  saveAdminAuditLog([newAudit, ...audit]);

  return application;
}

export function appendAuditEntry(params: {
  applicationId: string;
  storeName: string;
  action: string;
  fromStatus?: VendorApplicationStatus;
  toStatus?: VendorApplicationStatus;
  note: string;
}): AdminAuditEntry[] {
  const current = loadAdminAuditLog();
  const entry: AdminAuditEntry = {
    id: `audit-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    applicationId: params.applicationId,
    storeName: params.storeName,
    action: params.action,
    fromStatus: params.fromStatus,
    toStatus: params.toStatus,
    note: params.note,
    actorLabel: "المؤسس (تجريبي)",
    createdAt: new Date().toISOString(),
  };
  const updated = [entry, ...current].slice(0, 50);
  saveAdminAuditLog(updated);
  return updated;
}

export function resetDemoOnboardingData() {
  saveVendorApplications(SAMPLE_VENDOR_APPLICATIONS);
  saveAdminAuditLog(SAMPLE_AUDIT_LOG);
  return {
    applications: SAMPLE_VENDOR_APPLICATIONS,
    auditLog: SAMPLE_AUDIT_LOG,
  };
}
