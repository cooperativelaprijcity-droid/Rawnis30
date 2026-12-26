import type { ProductStatusValue } from "@/modules/catalog/product-review";
import type { OrderStatusValue } from "@/modules/orders/status-transitions";

export const PRODUCT_STATUS_META: Record<
  ProductStatusValue,
  { label: string; badgeClass: string }
> = {
  DRAFT: {
    label: "مسودة",
    badgeClass: "border-sand-300 bg-sand-100 text-ink-muted",
  },
  PENDING_REVIEW: {
    label: "بانتظار المراجعة",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
  },
  PUBLISHED: {
    label: "منشور",
    badgeClass: "border-olive/30 bg-olive-light text-olive",
  },
  ARCHIVED: {
    label: "مؤرشف",
    badgeClass: "border-red-200 bg-red-50 text-red-800",
  },
};

export const ORDER_STATUS_META: Record<
  OrderStatusValue,
  { label: string; badgeClass: string }
> = {
  PENDING_CONFIRMATION: {
    label: "بانتظار التأكيد",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
  },
  CONFIRMED: {
    label: "مؤكد",
    badgeClass: "border-clay/30 bg-clay/10 text-clay-dark",
  },
  PREPARING: {
    label: "قيد التجهيز",
    badgeClass: "border-sky-300 bg-sky-50 text-sky-900",
  },
  SHIPPED: {
    label: "تم الشحن",
    badgeClass: "border-indigo-300 bg-indigo-50 text-indigo-900",
  },
  DELIVERED: {
    label: "تم التسليم",
    badgeClass: "border-olive/30 bg-olive-light text-olive",
  },
  CANCELLED: {
    label: "ملغى",
    badgeClass: "border-red-200 bg-red-50 text-red-800",
  },
};
