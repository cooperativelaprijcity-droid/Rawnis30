import type { UserRole } from "@/lib/rbac";
import { isAdminRole } from "@/lib/rbac";

export type ProductStatusValue =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "PUBLISHED"
  | "ARCHIVED";

export interface VendorProductUpdateFields {
  title?: string;
  shortSubtitle?: string;
  description?: string;
  originNote?: string;
  priceMad?: number;
  unitLabel?: string;
  stock?: number;
  status?: "DRAFT" | "PENDING_REVIEW" | "ARCHIVED";
}

/**
 * يحدد الحالة النهائية للمنتج عند تعديله:
 * - الإدارة (ADMIN / SUPER_ADMIN) تحتفظ بصلاحية الإبقاء على الحالة الحالية أو تغييرها.
 * - البائع (VENDOR) يستطيع تحديث المخزون فقط دون إعادة مراجعة حتى يدير التوفر بسهولة من الهاتف.
 * - إذا عدّل البائع بيانات المحتوى أو السعر لمنتج منشور (PUBLISHED) دون إيقافه (DRAFT/ARCHIVED)،
 *   يعود المنتج تلقائياً إلى PENDING_REVIEW لحماية العملاء من ادعاءات أو أسعار غير مراجعة.
 */
export function resolveUpdatedProductStatus(params: {
  role: UserRole;
  currentStatus: ProductStatusValue;
  input: VendorProductUpdateFields;
}): ProductStatusValue {
  const { role, currentStatus, input } = params;
  const requestedStatus = input.status;

  if (isAdminRole(role)) {
    return requestedStatus ?? currentStatus;
  }

  if (requestedStatus !== undefined) {
    return requestedStatus;
  }

  const editsReviewedContent =
    input.title !== undefined ||
    input.shortSubtitle !== undefined ||
    input.description !== undefined ||
    input.originNote !== undefined ||
    input.priceMad !== undefined ||
    input.unitLabel !== undefined;

  if (currentStatus === "PUBLISHED" && editsReviewedContent) {
    return "PENDING_REVIEW";
  }

  return currentStatus;
}
