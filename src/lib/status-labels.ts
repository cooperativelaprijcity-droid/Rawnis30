import type { ProductStatusValue } from "@/modules/catalog/product-review";
import type { OrderStatusValue } from "@/modules/orders/status-transitions";
import type { Locale } from "@/modules/i18n/config";

export const PRODUCT_STATUS_META: Record<
  ProductStatusValue,
  { label: string; labelFr: string; badgeClass: string }
> = {
  DRAFT: {
    label: "مسودة",
    labelFr: "Brouillon",
    badgeClass: "border-sand-300 bg-sand-100 text-ink-muted",
  },
  PENDING_REVIEW: {
    label: "بانتظار المراجعة",
    labelFr: "En attente",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
  },
  PUBLISHED: {
    label: "منشور",
    labelFr: "Publié",
    badgeClass: "border-olive/30 bg-olive-light text-olive",
  },
  ARCHIVED: {
    label: "مؤرشف",
    labelFr: "Archivé",
    badgeClass: "border-red-200 bg-red-50 text-red-800",
  },
};

export const ORDER_STATUS_META: Record<
  OrderStatusValue,
  { label: string; labelFr: string; badgeClass: string }
> = {
  PENDING_CONFIRMATION: {
    label: "بانتظار التأكيد",
    labelFr: "En attente de confirmation",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
  },
  CONFIRMED: {
    label: "مؤكد",
    labelFr: "Confirmée",
    badgeClass: "border-clay/30 bg-clay/10 text-clay-dark",
  },
  PREPARING: {
    label: "قيد التجهيز",
    labelFr: "En préparation",
    badgeClass: "border-sky-300 bg-sky-50 text-sky-900",
  },
  SHIPPED: {
    label: "تم الشحن",
    labelFr: "Expédiée",
    badgeClass: "border-indigo-300 bg-indigo-50 text-indigo-900",
  },
  DELIVERED: {
    label: "تم التسليم",
    labelFr: "Livrée",
    badgeClass: "border-olive/30 bg-olive-light text-olive",
  },
  CANCELLED: {
    label: "ملغى",
    labelFr: "Annulée",
    badgeClass: "border-red-200 bg-red-50 text-red-800",
  },
};

export function getProductStatusLabel(
  status: ProductStatusValue,
  locale: Locale = "ar"
): string {
  const meta = PRODUCT_STATUS_META[status];
  return locale === "fr" ? meta.labelFr : meta.label;
}

export function getOrderStatusLabel(
  status: OrderStatusValue,
  locale: Locale = "ar"
): string {
  const meta = ORDER_STATUS_META[status];
  return locale === "fr" ? meta.labelFr : meta.label;
}
