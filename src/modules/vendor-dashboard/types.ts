import type { SellerKind } from "@/modules/catalog/types";
import type { ProductStatusValue } from "@/modules/catalog/product-review";
import type { OrderStatusValue } from "@/modules/orders/status-transitions";
import type { VendorApplicationStatus } from "@/modules/vendor-onboarding/types";

export interface VendorStoreSummary {
  id: string;
  referenceCode: string;
  slug: string;
  name: string;
  kind: SellerKind;
  status: VendorApplicationStatus;
  city: string;
  region: string;
  primaryCategorySlug: string | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  productsCount: number;
  orderItemsCount: number;
}

export interface VendorProductRecord {
  id: string;
  slug: string;
  title: string;
  shortSubtitle: string;
  description?: string;
  originNote: string;
  priceMad: number;
  unitLabel: string;
  stock: number;
  status: ProductStatusValue;
  featured: boolean;
  isDemo: boolean;
  storeId: string;
  createdAt: string;
  updatedAt: string;
  store: {
    id: string;
    name: string;
    slug: string;
    status: VendorApplicationStatus;
  };
  category: {
    slug: string;
    nameAr: string;
  };
  images: Array<{
    url: string;
    alt: string;
  }>;
}

export interface VendorOrderItemRecord {
  id: string;
  productId: string;
  storeId: string;
  storeName: string;
  productTitle: string;
  unitLabel: string;
  unitPriceMad: number;
  quantity: number;
  lineTotalMad: number;
}

export interface VendorOrderRecord {
  id: string;
  orderNumber: string;
  status: OrderStatusValue;
  paymentMethod: string;
  shippingCity: string;
  customerName: string;
  customerPhone: string;
  customerNotes: string | null;
  createdAt: string;
  updatedAt: string;
  vendorSubtotalMad: number;
  isMultiVendor: boolean;
  items: VendorOrderItemRecord[];
}

export const PRODUCT_STATUS_META: Record<
  ProductStatusValue,
  { label: string; badgeClass: string }
> = {
  DRAFT: {
    label: "مسودة",
    badgeClass: "bg-sand-100 text-ink-muted border-sand-300",
  },
  PENDING_REVIEW: {
    label: "قيد المراجعة",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-200",
  },
  PUBLISHED: {
    label: "منشور",
    badgeClass: "bg-olive-light text-olive border-olive/30",
  },
  ARCHIVED: {
    label: "مؤرشف",
    badgeClass: "bg-red-50 text-red-800 border-red-200",
  },
};

export const ORDER_STATUS_META: Record<
  OrderStatusValue,
  { label: string; badgeClass: string }
> = {
  PENDING_CONFIRMATION: {
    label: "بانتظار تأكيد الإدارة",
    badgeClass: "bg-sand-100 text-ink border-sand-300",
  },
  CONFIRMED: {
    label: "مؤكد (جاهز للتحضير)",
    badgeClass: "bg-clay-light text-clay-dark border-clay/30",
  },
  PREPARING: {
    label: "قيد التحضير",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-200",
  },
  SHIPPED: {
    label: "تم الشحن",
    badgeClass: "bg-olive-light text-olive border-olive/30",
  },
  DELIVERED: {
    label: "تم التسليم",
    badgeClass: "bg-olive/15 text-olive border-olive/40",
  },
  CANCELLED: {
    label: "ملغى",
    badgeClass: "bg-red-50 text-red-800 border-red-200",
  },
};

/**
 * بيانات عرض تجريبية محلية للوحة البائع عند غياب DATABASE_URL / AUTH_SECRET
 * لا تمثل أي متجر أو عميل أو طلب حقيقي.
 */
export const DEMO_VENDOR_STORES: VendorStoreSummary[] = [
  {
    id: "demo-store-argan",
    referenceCode: "STORE-DEMO-001",
    slug: "atlas-argan-demo",
    name: "تعاونية نساء الأطلس للأركان (نموذج تجريبي)",
    kind: "COOPERATIVE",
    status: "APPROVED",
    city: "تارودانت",
    region: "سوس ماسة",
    primaryCategorySlug: "natural-oils",
    isDemo: true,
    createdAt: "2026-12-20T09:00:00.000Z",
    updatedAt: "2026-12-24T10:00:00.000Z",
    productsCount: 2,
    orderItemsCount: 3,
  },
];

export const DEMO_VENDOR_PRODUCTS: VendorProductRecord[] = [
  {
    id: "demo-prod-argan-1",
    slug: "pure-argan-oil-demo",
    title: "زيت أركان تجميلي نقي (نموذج تجريبي)",
    shortSubtitle: "معصور على البارد في قارورة زجاجية داكنة",
    originNote: "تارودانت — سوس ماسة",
    priceMad: 165,
    unitLabel: "100 مل",
    stock: 14,
    status: "PUBLISHED",
    featured: true,
    isDemo: true,
    storeId: "demo-store-argan",
    createdAt: "2026-12-20T10:00:00.000Z",
    updatedAt: "2026-12-24T10:00:00.000Z",
    store: {
      id: "demo-store-argan",
      name: "تعاونية نساء الأطلس للأركان (نموذج تجريبي)",
      slug: "atlas-argan-demo",
      status: "APPROVED",
    },
    category: {
      slug: "natural-oils",
      nameAr: "الزيوت الطبيعية",
    },
    images: [{ url: "/images/argan-oil.jpg", alt: "زيت أركان تجميلي تجريبي" }],
  },
  {
    id: "demo-prod-argan-2",
    slug: "amlou-almond-demo",
    title: "أملو باللوز والأركان (نموذج تجريبي)",
    shortSubtitle: "تحضير منزلي بكميات صغيرة بدون مواد حافظة",
    originNote: "تارودانت — سوس ماسة",
    priceMad: 140,
    unitLabel: "250 غ",
    stock: 6,
    status: "PENDING_REVIEW",
    featured: false,
    isDemo: true,
    storeId: "demo-store-argan",
    createdAt: "2026-12-23T12:00:00.000Z",
    updatedAt: "2026-12-24T12:00:00.000Z",
    store: {
      id: "demo-store-argan",
      name: "تعاونية نساء الأطلس للأركان (نموذج تجريبي)",
      slug: "atlas-argan-demo",
      status: "APPROVED",
    },
    category: {
      slug: "honey-terroir",
      nameAr: "العسل والمنتجات المجالية",
    },
    images: [{ url: "/images/hero-craft.jpg", alt: "منتج مجالي تجريبي" }],
  },
];

export const DEMO_VENDOR_ORDERS: VendorOrderRecord[] = [
  {
    id: "demo-ord-1",
    orderNumber: "ORD-2026-DEMO01",
    status: "CONFIRMED",
    paymentMethod: "COD",
    shippingCity: "مراكش",
    customerName: "عميل تجريبي (وهمي)",
    customerPhone: "0600000000",
    customerNotes: "طلب عرض تجريبي لاختبار زر بدء التحضير.",
    createdAt: "2026-12-25T11:30:00.000Z",
    updatedAt: "2026-12-25T12:00:00.000Z",
    vendorSubtotalMad: 330,
    isMultiVendor: false,
    items: [
      {
        id: "demo-item-1",
        productId: "demo-prod-argan-1",
        storeId: "demo-store-argan",
        storeName: "تعاونية نساء الأطلس للأركان (نموذج تجريبي)",
        productTitle: "زيت أركان تجميلي نقي (نموذج تجريبي)",
        unitLabel: "100 مل",
        unitPriceMad: 165,
        quantity: 2,
        lineTotalMad: 330,
      },
    ],
  },
  {
    id: "demo-ord-2",
    orderNumber: "ORD-2026-DEMO02",
    status: "PREPARING",
    paymentMethod: "COD",
    shippingCity: "الدار البيضاء",
    customerName: "عميل تجريبي (وهمي 2)",
    customerPhone: "0600000001",
    customerNotes: null,
    createdAt: "2026-12-24T15:15:00.000Z",
    updatedAt: "2026-12-24T16:45:00.000Z",
    vendorSubtotalMad: 165,
    isMultiVendor: true,
    items: [
      {
        id: "demo-item-2",
        productId: "demo-prod-argan-1",
        storeId: "demo-store-argan",
        storeName: "تعاونية نساء الأطلس للأركان (نموذج تجريبي)",
        productTitle: "زيت أركان تجميلي نقي (نموذج تجريبي)",
        unitLabel: "100 مل",
        unitPriceMad: 165,
        quantity: 1,
        lineTotalMad: 165,
      },
    ],
  },
];
