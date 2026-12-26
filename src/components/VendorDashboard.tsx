"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Layers,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  ShoppingBag,
  Store,
  Truck,
  X,
} from "lucide-react";
import { buildWhatsAppShareUrl, formatMad } from "@/lib/format";
import type { UserRole } from "@/lib/rbac";
import { SAMPLE_CATEGORIES } from "@/modules/catalog/sample-data";
import type { Category } from "@/modules/catalog/types";
import { resolveUpdatedProductStatus } from "@/modules/catalog/product-review";
import {
  canTransitionOrderStatus,
  type OrderStatusValue,
} from "@/modules/orders/status-transitions";
import {
  DEMO_VENDOR_ORDERS,
  DEMO_VENDOR_PRODUCTS,
  DEMO_VENDOR_STORES,
  ORDER_STATUS_META,
  PRODUCT_STATUS_META,
  type VendorOrderRecord,
  type VendorProductRecord,
  type VendorStoreSummary,
} from "@/modules/vendor-dashboard/types";
import { APPLICATION_STATUS_META } from "@/modules/vendor-onboarding/types";

type DashboardTab = "products" | "orders" | "stores";
type Mode = "loading" | "api" | "demo" | "unauth";

interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string[]>;
  };
}

interface ProductFormState {
  storeId: string;
  categorySlug: string;
  title: string;
  shortSubtitle: string;
  description: string;
  originNote: string;
  priceMad: string;
  unitLabel: string;
  stock: string;
  imageUrl: string;
  imageAlt: string;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  storeId: "",
  categorySlug: SAMPLE_CATEGORIES[0]?.slug ?? "natural-oils",
  title: "",
  shortSubtitle: "",
  description: "",
  originNote: "",
  priceMad: "",
  unitLabel: "100 مل",
  stock: "10",
  imageUrl: "",
  imageAlt: "",
};

const ORDER_ACTION_LABELS: Record<OrderStatusValue, string> = {
  PENDING_CONFIRMATION: "إعادة للانتظار",
  CONFIRMED: "تأكيد الطلب",
  PREPARING: "بدء التحضير",
  SHIPPED: "تأكيد الشحن",
  DELIVERED: "تأكيد التسليم",
  CANCELLED: "إلغاء وإرجاع المخزون",
};

function formatDateShort(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ar-MA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function extractApiError(
  body: ApiErrorPayload | null | undefined,
  fallback: string
): string {
  const firstDetail = body?.error?.details
    ? Object.values(body.error.details).flat()[0]
    : undefined;
  return firstDetail ?? body?.error?.message ?? fallback;
}

export function VendorDashboard() {
  const [mode, setMode] = useState<Mode>("loading");
  const [userRole, setUserRole] = useState<UserRole>("VENDOR");
  const [userName, setUserName] = useState<string>("");
  const [notice, setNotice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<DashboardTab>("products");
  const [stores, setStores] = useState<VendorStoreSummary[]>([]);
  const [products, setProducts] = useState<VendorProductRecord[]>([]);
  const [orders, setOrders] = useState<VendorOrderRecord[]>([]);
  const [categories, setCategories] = useState<Category[]>(SAMPLE_CATEGORIES);

  const [productStatusFilter, setProductStatusFilter] = useState<string>("ALL");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // نموذج إضافة / تعديل منتج
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<VendorProductRecord | null>(null);
  const [productForm, setProductForm] =
    useState<ProductFormState>(EMPTY_PRODUCT_FORM);

  const activateDemoMode = useCallback((message: string) => {
    setMode("demo");
    setUserRole("VENDOR");
    setUserName("معاينة تجريبية");
    setStores(DEMO_VENDOR_STORES);
    setProducts(DEMO_VENDOR_PRODUCTS);
    setOrders(DEMO_VENDOR_ORDERS);
    setCategories(SAMPLE_CATEGORIES);
    setNotice(message);
    setProductForm((prev) => ({
      ...prev,
      storeId: DEMO_VENDOR_STORES[0]?.id ?? "",
    }));
  }, []);

  const loadLiveData = useCallback(async () => {
    try {
      const [meRes, storesRes, categoriesRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/vendor/stores", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
      ]);

      if (categoriesRes.ok) {
        const catBody = (await categoriesRes.json()) as {
          data?: { categories?: Category[] };
        };
        if (catBody.data?.categories?.length) {
          setCategories(catBody.data.categories);
        }
      }

      if (meRes.status === 503 || storesRes.status === 503) {
        activateDemoMode(
          "قاعدة البيانات PostgreSQL أو مفتاح AUTH_SECRET غير مربوطَين بعد (وضع العرض التجريبي المحلي). يمكنك اختبار إضافة وتعديل المنتجات وتحديث حالات الطلبات بأمان داخل المتصفح فقط."
        );
        return;
      }

      if (meRes.status === 401 || storesRes.status === 401) {
        setMode("unauth");
        setNotice(
          "يتطلب الوصول لبيانات متجرك الحقيقية تسجيل الدخول بحساب بائع معتمد أو مدير."
        );
        return;
      }

      if (!meRes.ok || !storesRes.ok) {
        activateDemoMode(
          "تعذر تحميل بيانات الخادم حالياً. نعرض لك معاينة تجريبية محلية مؤقتة."
        );
        return;
      }

      const meBody = (await meRes.json()) as {
        data?: { user?: { role: UserRole; name: string } };
      };
      const storesBody = (await storesRes.json()) as {
        data?: { stores?: VendorStoreSummary[] };
      };

      const role = meBody.data?.user?.role ?? "CUSTOMER";
      const name = meBody.data?.user?.name ?? "";
      const loadedStores = storesBody.data?.stores ?? [];

      setUserRole(role);
      setUserName(name);
      setStores(loadedStores);
      setMode("api");
      setNotice(null);

      const firstApproved = loadedStores.find((s) => s.status === "APPROVED");
      if (firstApproved) {
        setProductForm((prev) => ({
          ...prev,
          storeId: prev.storeId || firstApproved.id,
        }));
      }

      // CUSTOMER لا يملك صلاحية قراءة /api/vendor/products أو /orders بعد حتى يُعتمد متجره.
      if (role === "CUSTOMER") {
        setProducts([]);
        setOrders([]);
        setActiveTab("stores");
        return;
      }

      const [productsRes, ordersRes] = await Promise.all([
        fetch("/api/vendor/products", { cache: "no-store" }),
        fetch("/api/vendor/orders", { cache: "no-store" }),
      ]);

      if (productsRes.ok) {
        const prodBody = (await productsRes.json()) as {
          data?: { products?: VendorProductRecord[] };
        };
        setProducts(prodBody.data?.products ?? []);
      }
      if (ordersRes.ok) {
        const ordBody = (await ordersRes.json()) as {
          data?: { orders?: VendorOrderRecord[] };
        };
        setOrders(ordBody.data?.orders ?? []);
      }
    } catch {
      activateDemoMode(
        "تعذر الاتصال بالخادم حالياً. تم تفعيل وضع المعاينة التجريبية المحلية."
      );
    }
  }, [activateDemoMode]);

  useEffect(() => {
    void loadLiveData();
  }, [loadLiveData]);

  const handleRefresh = async () => {
    if (mode !== "api") return;
    setRefreshing(true);
    setFeedback(null);
    await loadLiveData();
    setRefreshing(false);
  };

  const approvedStores = useMemo(
    () => stores.filter((store) => store.status === "APPROVED"),
    [stores]
  );

  const canCreateProducts =
    mode === "demo" ||
    userRole === "ADMIN" ||
    userRole === "SUPER_ADMIN" ||
    (userRole === "VENDOR" && approvedStores.length > 0);

  const filteredProducts = useMemo(() => {
    if (productStatusFilter === "ALL") return products;
    return products.filter((p) => p.status === productStatusFilter);
  }, [products, productStatusFilter]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === "ALL") return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const kpis = useMemo(() => {
    const publishedCount = products.filter((p) => p.status === "PUBLISHED").length;
    const actionOrdersCount = orders.filter(
      (o) =>
        !o.isMultiVendor &&
        (o.status === "CONFIRMED" || o.status === "PREPARING")
    ).length;
    const totalRevenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((acc, o) => acc + o.vendorSubtotalMad, 0);

    return {
      totalProducts: products.length,
      publishedCount,
      actionOrdersCount,
      totalRevenue,
    };
  }, [products, orders]);

  const openAddProductForm = () => {
    setEditingProduct(null);
    setFeedback(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      storeId: approvedStores[0]?.id ?? stores[0]?.id ?? "",
      categorySlug: categories[0]?.slug ?? "natural-oils",
    });
    setShowAddForm(true);
  };

  const openEditProductForm = (product: VendorProductRecord) => {
    setShowAddForm(false);
    setFeedback(null);
    setEditingProduct(product);
    setProductForm({
      storeId: product.storeId,
      categorySlug: product.category.slug,
      title: product.title,
      shortSubtitle: product.shortSubtitle,
      description: product.description ?? "",
      originNote: product.originNote,
      priceMad: String(product.priceMad),
      unitLabel: product.unitLabel,
      stock: String(product.stock),
      imageUrl: product.images[0]?.url ?? "",
      imageAlt: product.images[0]?.alt ?? "",
    });
  };

  const closeForms = () => {
    setShowAddForm(false);
    setEditingProduct(null);
  };

  const handleQuickStockChange = async (
    product: VendorProductRecord,
    delta: number
  ) => {
    const nextStock = Math.max(0, product.stock + delta);
    if (nextStock === product.stock) return;

    setFeedback(null);
    setBusyKey(`stock:${product.id}`);

    if (mode === "demo") {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id
            ? { ...item, stock: nextStock, updatedAt: new Date().toISOString() }
            : item
        )
      );
      setFeedback({
        type: "success",
        text: `تم تحديث مخزون «${product.title}» إلى ${nextStock} (معاينة محلية).`,
      });
      setBusyKey(null);
      return;
    }

    try {
      const response = await fetch(`/api/vendor/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: nextStock }),
      });
      const body = (await response.json().catch(() => ({}))) as ApiErrorPayload & {
        data?: { product?: { stock: number; status: VendorProductRecord["status"]; updatedAt: string } };
      };

      if (!response.ok || !body.data?.product) {
        setFeedback({
          type: "error",
          text: extractApiError(body, "تعذر تحديث المخزون حالياً."),
        });
        return;
      }

      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                stock: body.data!.product!.stock,
                status: body.data!.product!.status,
                updatedAt: body.data!.product!.updatedAt,
              }
            : item
        )
      );
      setFeedback({
        type: "success",
        text: `تم تحديث مخزون «${product.title}» إلى ${body.data.product.stock} دون تغيير حالة النشر.`,
      });
    } catch {
      setFeedback({ type: "error", text: "تعذر الاتصال بالخادم لتحديث المخزون." });
    } finally {
      setBusyKey(null);
    }
  };

  const handleSubmitProduct = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setFeedback(null);

    const parsedPrice = Number(productForm.priceMad);
    const parsedStock = Number.parseInt(productForm.stock, 10);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFeedback({ type: "error", text: "السعر يجب أن يكون رقماً أكبر من 0." });
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setFeedback({ type: "error", text: "المخزون يجب أن يكون عدداً صحيحاً غير سالب." });
      return;
    }

    if (editingProduct) {
      setBusyKey(`edit:${editingProduct.id}`);
      const payload = {
        title: productForm.title.trim(),
        shortSubtitle: productForm.shortSubtitle.trim(),
        originNote: productForm.originNote.trim(),
        priceMad: parsedPrice,
        unitLabel: productForm.unitLabel.trim(),
        stock: parsedStock,
        ...(productForm.description.trim().length >= 15
          ? { description: productForm.description.trim() }
          : {}),
      };

      if (mode === "demo") {
        const nextStatus = resolveUpdatedProductStatus({
          role: userRole,
          currentStatus: editingProduct.status,
          input: payload,
        });
        setProducts((prev) =>
          prev.map((item) =>
            item.id === editingProduct.id
              ? {
                  ...item,
                  ...payload,
                  status: nextStatus,
                  updatedAt: new Date().toISOString(),
                }
              : item
          )
        );
        setFeedback({
          type: "success",
          text:
            editingProduct.status === "PUBLISHED" &&
            nextStatus === "PENDING_REVIEW"
              ? "تم تعديل المنتج وأُعيد تلقائياً إلى «قيد المراجعة» (معاينة محلية)."
              : "تم حفظ تعديلات المنتج (معاينة محلية).",
        });
        setEditingProduct(null);
        setBusyKey(null);
        return;
      }

      try {
        const response = await fetch(`/api/vendor/products/${editingProduct.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const body = (await response.json().catch(() => ({}))) as ApiErrorPayload & {
          data?: {
            product?: {
              id: string;
              title: string;
              shortSubtitle: string;
              priceMad: number;
              unitLabel: string;
              stock: number;
              status: VendorProductRecord["status"];
              updatedAt: string;
            };
          };
        };

        if (!response.ok || !body.data?.product) {
          setFeedback({
            type: "error",
            text: extractApiError(body, "تعذر حفظ تعديلات المنتج."),
          });
          return;
        }

        const updated = body.data.product;
        setProducts((prev) =>
          prev.map((item) =>
            item.id === editingProduct.id
              ? {
                  ...item,
                  title: updated.title,
                  shortSubtitle: updated.shortSubtitle,
                  description: payload.description ?? item.description,
                  originNote: payload.originNote,
                  priceMad: updated.priceMad,
                  unitLabel: updated.unitLabel,
                  stock: updated.stock,
                  status: updated.status,
                  updatedAt: updated.updatedAt,
                }
              : item
          )
        );
        setFeedback({
          type: "success",
          text:
            editingProduct.status === "PUBLISHED" &&
            updated.status === "PENDING_REVIEW"
              ? "تم حفظ التعديلات وأُعيد المنتج تلقائياً إلى «قيد المراجعة» لحماية العملاء."
              : "تم حفظ تعديلات المنتج بنجاح.",
        });
        setEditingProduct(null);
      } catch {
        setFeedback({ type: "error", text: "تعذر الاتصال بالخادم حالياً." });
      } finally {
        setBusyKey(null);
      }
      return;
    }

    // إضافة منتج جديد
    setBusyKey("create-product");
    const createPayload = {
      storeId: productForm.storeId,
      categorySlug: productForm.categorySlug,
      title: productForm.title.trim(),
      shortSubtitle: productForm.shortSubtitle.trim(),
      description: productForm.description.trim(),
      originNote: productForm.originNote.trim(),
      priceMad: parsedPrice,
      unitLabel: productForm.unitLabel.trim(),
      stock: parsedStock,
      imageUrl: productForm.imageUrl.trim(),
      imageAlt: productForm.imageAlt.trim(),
    };

    if (mode === "demo") {
      const store = stores.find((s) => s.id === createPayload.storeId) ?? stores[0];
      const category =
        categories.find((c) => c.slug === createPayload.categorySlug) ?? categories[0];
      const newProduct: VendorProductRecord = {
        id: `demo-prod-${Date.now()}`,
        slug: `demo-product-${Date.now()}`,
        title: createPayload.title,
        shortSubtitle: createPayload.shortSubtitle,
        description: createPayload.description,
        originNote: createPayload.originNote,
        priceMad: createPayload.priceMad,
        unitLabel: createPayload.unitLabel,
        stock: createPayload.stock,
        status: "PENDING_REVIEW",
        featured: false,
        isDemo: true,
        storeId: store?.id ?? "demo-store",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        store: {
          id: store?.id ?? "demo-store",
          name: store?.name ?? "متجر تجريبي",
          slug: store?.slug ?? "demo-store",
          status: "APPROVED",
        },
        category: {
          slug: category?.slug ?? "natural-oils",
          nameAr: category?.nameAr ?? "الزيوت الطبيعية",
        },
        images: createPayload.imageUrl
          ? [{ url: createPayload.imageUrl, alt: createPayload.imageAlt || createPayload.title }]
          : [{ url: "/images/hero-craft.jpg", alt: createPayload.title }],
      };
      setProducts((prev) => [newProduct, ...prev]);
      setFeedback({
        type: "success",
        text: `تمت إضافة «${newProduct.title}» بحالة «قيد المراجعة» (معاينة محلية).`,
      });
      setShowAddForm(false);
      setBusyKey(null);
      return;
    }

    try {
      const response = await fetch("/api/vendor/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createPayload),
      });
      const body = (await response.json().catch(() => ({}))) as ApiErrorPayload & {
        data?: { product?: { id: string; title: string } };
      };

      if (!response.ok || !body.data?.product) {
        setFeedback({
          type: "error",
          text: extractApiError(body, "تعذر إضافة المنتج الجديد."),
        });
        return;
      }

      setShowAddForm(false);
      setFeedback({
        type: "success",
        text: `تمت إضافة المنتج «${body.data.product.title}» بنجاح بحالة «قيد المراجعة».`,
      });
      await loadLiveData();
    } catch {
      setFeedback({ type: "error", text: "تعذر الاتصال بالخادم حالياً." });
    } finally {
      setBusyKey(null);
    }
  };

  const handleOrderTransition = async (
    order: VendorOrderRecord,
    nextStatus: OrderStatusValue
  ) => {
    setFeedback(null);
    setBusyKey(`order:${order.id}:${nextStatus}`);

    if (mode === "demo") {
      setOrders((prev) =>
        prev.map((item) =>
          item.id === order.id
            ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
            : item
        )
      );
      if (nextStatus === "CANCELLED") {
        setProducts((prev) =>
          prev.map((prod) => {
            const matched = order.items.find((i) => i.productId === prod.id);
            return matched ? { ...prod, stock: prod.stock + matched.quantity } : prod;
          })
        );
      }
      setFeedback({
        type: "success",
        text: `تم تحديث حالة الطلب ${order.orderNumber} إلى «${ORDER_STATUS_META[nextStatus].label}» (معاينة محلية).`,
      });
      setBusyKey(null);
      return;
    }

    try {
      const response = await fetch(`/api/vendor/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const body = (await response.json().catch(() => ({}))) as ApiErrorPayload & {
        data?: { order?: { status: OrderStatusValue; updatedAt: string } };
      };

      if (!response.ok || !body.data?.order) {
        setFeedback({
          type: "error",
          text: extractApiError(body, "تعذر تحديث حالة الطلب."),
        });
        return;
      }

      setOrders((prev) =>
        prev.map((item) =>
          item.id === order.id
            ? {
                ...item,
                status: body.data!.order!.status,
                updatedAt: body.data!.order!.updatedAt,
              }
            : item
        )
      );
      setFeedback({
        type: "success",
        text:
          nextStatus === "CANCELLED"
            ? `تم إلغاء الطلب ${order.orderNumber} وإعادة الكميات للمخزون تلقائياً.`
            : `تم تحديث حالة الطلب ${order.orderNumber} إلى «${ORDER_STATUS_META[nextStatus].label}».`,
      });
    } catch {
      setFeedback({ type: "error", text: "تعذر الاتصال بالخادم لتحديث الطلب." });
    } finally {
      setBusyKey(null);
    }
  };

  if (mode === "loading") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl border border-sand-200 bg-white"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-3xl border border-sand-200 bg-white" />
      </div>
    );
  }

  if (mode === "unauth") {
    return (
      <div className="rounded-3xl border border-sand-200 bg-white p-6 text-center shadow-soft sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-clay-light text-clay">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-ink">
          سجّل دخولك للوصول إلى لوحة البائع
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          {notice}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 hover:bg-clay"
          >
            <Lock className="h-4 w-4" />
            <span>تسجيل الدخول</span>
          </Link>
          <button
            type="button"
            onClick={() =>
              activateDemoMode(
                "أنت تشاهد الآن معاينة تجريبية محلية للوحة البائع (لا تمثل بيانات حقيقية)."
              )
            }
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-sand-300 bg-white px-6 text-sm font-semibold text-ink hover:bg-sand-100"
          >
            <span>تجربة الواجهة (وضع العرض)</span>
          </button>
        </div>
      </div>
    );
  }

  const getAllowedNextStatuses = (order: VendorOrderRecord): OrderStatusValue[] => {
    if (order.isMultiVendor && userRole === "VENDOR") return [];
    const candidates: OrderStatusValue[] = [
      "CONFIRMED",
      "PREPARING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];
    return candidates.filter((next) =>
      canTransitionOrderStatus({
        role: userRole,
        fromStatus: order.status,
        toStatus: next,
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* تنبيه وضع العرض التجريبي */}
      {notice && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>{notice}</p>
          </div>
          <span className="w-fit shrink-0 rounded-full border border-amber-300 bg-white/80 px-2.5 py-1 text-[11px] font-semibold">
            وضع العرض التجريبي
          </span>
        </div>
      )}

      {/* شريط الحالة العلوي */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white px-3 py-1.5 font-semibold text-ink">
            <Store className="h-3.5 w-3.5 text-clay" />
            <span>{userName || "حساب البائع"}</span>
          </span>
          <span className="rounded-full bg-sand-100 px-2.5 py-1 font-mono text-[11px] text-ink-muted" dir="ltr">
            {userRole}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              mode === "api"
                ? "bg-olive-light text-olive"
                : "bg-amber-100 text-amber-900"
            }`}
          >
            {mode === "api" ? "متصل بـ PostgreSQL" : "محلي تجريبي"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {mode === "api" && (
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={refreshing}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-3.5 text-xs font-semibold text-ink hover:bg-sand-100 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>تحديث</span>
            </button>
          )}
          {canCreateProducts && (
            <button
              type="button"
              onClick={openAddProductForm}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-sand-50 hover:bg-clay"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة منتج</span>
            </button>
          )}
        </div>
      </div>

      {/* تنبيهات النجاح والخطأ */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-xs font-medium leading-relaxed ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-olive/30 bg-olive-light text-olive"
          }`}
        >
          <div className="flex items-start gap-2">
            {feedback.type === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="إغلاق الرسالة"
            className="rounded-full p-1 hover:bg-black/5"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* مؤشرات سريعة */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-sand-200 bg-white p-4">
          <p className="text-xs text-ink-soft">إجمالي المنتجات</p>
          <p className="mt-1.5 text-2xl font-bold text-ink">{kpis.totalProducts}</p>
        </div>
        <div className="rounded-2xl border border-sand-200 bg-white p-4">
          <p className="text-xs text-ink-soft">منشور في السوق</p>
          <p className="mt-1.5 text-2xl font-bold text-olive">
            {kpis.publishedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-sand-200 bg-white p-4">
          <p className="text-xs text-ink-soft">طلبات تنتظر إجراءً</p>
          <p className="mt-1.5 text-2xl font-bold text-clay">
            {kpis.actionOrdersCount}
          </p>
        </div>
        <div className="rounded-2xl border border-sand-200 bg-white p-4">
          <p className="text-xs text-ink-soft">مبيعات المتجر (غير الملغاة)</p>
          <p className="mt-1.5 text-xl font-bold text-ink sm:text-2xl">
            {formatMad(kpis.totalRevenue)}
          </p>
        </div>
      </div>

      {/* تنبيه إن كان المستخدم عميلاً بلا متجر معتمد بعد */}
      {mode === "api" && userRole === "CUSTOMER" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-bold">حسابك لم يُرقَّ إلى بائع معتمد بعد</p>
          <p className="mt-1 text-xs leading-relaxed">
            يمكنك متابعة حالة طلب الانضمام في تبويب «متاجري» أدناه. بمجرد موافقة
            الإدارة (`APPROVED`) ستُفتح صلاحية إضافة المنتجات وإدارة الطلبات
            تلقائياً.
          </p>
        </div>
      )}

      {/* نموذج إضافة أو تعديل منتج */}
      {(showAddForm || editingProduct) && (
        <section className="rounded-3xl border border-sand-300 bg-white p-5 shadow-soft sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink">
                {editingProduct
                  ? `تعديل المنتج: ${editingProduct.title}`
                  : "إضافة منتج جديد للمراجعة"}
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                {editingProduct?.status === "PUBLISHED"
                  ? "تنبيه: تعديل العنوان أو الوصف أو السعر أو المصدر يعيد المنتج تلقائياً إلى «قيد المراجعة». لتعديل الكمية فقط استخدم أزرار (+) و(-) السريعة."
                  : "تُحفظ المنتجات الجديدة بحالة «قيد المراجعة» (PENDING_REVIEW) حتى تتحقق الإدارة من دقة البيانات والصور."}
              </p>
            </div>
            <button
              type="button"
              onClick={closeForms}
              aria-label="إغلاق النموذج"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-sand-200 text-ink-muted hover:bg-sand-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmitProduct} className="space-y-4">
            {!editingProduct && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    المتجر المعتمد *
                  </label>
                  <select
                    required
                    value={productForm.storeId}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        storeId: e.target.value,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm text-ink focus:border-clay focus:outline-none"
                  >
                    {(approvedStores.length > 0 ? approvedStores : stores).map(
                      (store) => (
                        <option key={store.id} value={store.id}>
                          {store.name}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    التصنيف *
                  </label>
                  <select
                    required
                    value={productForm.categorySlug}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        categorySlug: e.target.value,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm text-ink focus:border-clay focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.nameAr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  اسم المنتج *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={140}
                  value={productForm.title}
                  onChange={(e) =>
                    setProductForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="مثال: زيت أركان تجميلي نقي"
                  className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 text-sm text-ink focus:border-clay focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  المصدر / المنطقة *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={160}
                  value={productForm.originNote}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      originNote: e.target.value,
                    }))
                  }
                  placeholder="مثال: تارودانت — سوس ماسة"
                  className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 text-sm text-ink focus:border-clay focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                وصف قصير (يظهر على البطاقة) *
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={180}
                value={productForm.shortSubtitle}
                onChange={(e) =>
                  setProductForm((prev) => ({
                    ...prev,
                    shortSubtitle: e.target.value,
                  }))
                }
                placeholder="مثال: عصر بارد بكميات صغيرة في قارورة زجاجية داكنة"
                className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 text-sm text-ink focus:border-clay focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                الوصف الكامل وطريقة الصنع {editingProduct ? "(اختياري عند التعديل)" : "*"}
              </label>
              <textarea
                rows={3}
                required={!editingProduct}
                minLength={editingProduct ? undefined : 15}
                maxLength={3000}
                value={productForm.description}
                onChange={(e) =>
                  setProductForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="اذكر المكونات، طريقة الحفظ، والكمية (15 حرفاً على الأقل)..."
                className="w-full rounded-xl border border-sand-300 bg-sand-50 p-3.5 text-sm text-ink focus:border-clay focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  السعر (د.م.) *
                </label>
                <input
                  type="number"
                  required
                  min="0.01"
                  max="100000"
                  step="0.01"
                  dir="ltr"
                  value={productForm.priceMad}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      priceMad: e.target.value,
                    }))
                  }
                  placeholder="165"
                  className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 text-end text-sm text-ink focus:border-clay focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  الوحدة *
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={productForm.unitLabel}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      unitLabel: e.target.value,
                    }))
                  }
                  placeholder="100 مل / 500 غ / قطعة"
                  className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 text-sm text-ink focus:border-clay focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  المخزون المتوفر *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max="100000"
                  step="1"
                  dir="ltr"
                  value={productForm.stock}
                  onChange={(e) =>
                    setProductForm((prev) => ({ ...prev, stock: e.target.value }))
                  }
                  className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 text-end text-sm text-ink focus:border-clay focus:outline-none"
                />
              </div>
            </div>

            {!editingProduct && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    رابط صورة حقيقية (اختياري — https://)
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={productForm.imageUrl}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        imageUrl: e.target.value,
                      }))
                    }
                    placeholder="https://..."
                    className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 text-end text-sm text-ink focus:border-clay focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    وصف الصورة البديل (اختياري)
                  </label>
                  <input
                    type="text"
                    maxLength={180}
                    value={productForm.imageAlt}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        imageAlt: e.target.value,
                      }))
                    }
                    placeholder="صورة توضح القارورة والتغليف"
                    className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 text-sm text-ink focus:border-clay focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeForms}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-sand-300 bg-white px-5 text-sm font-semibold text-ink hover:bg-sand-100"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={busyKey !== null}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 hover:bg-clay disabled:opacity-60"
              >
                {busyKey === "create-product" || busyKey?.startsWith("edit:")
                  ? "جاري الحفظ..."
                  : editingProduct
                    ? "حفظ التعديلات"
                    : "إرسال المنتج للمراجعة"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* شريط التبويبات */}
      <div className="flex gap-2 overflow-x-auto rounded-2xl border border-sand-200 bg-sand-100 p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors ${
            activeTab === "products"
              ? "bg-white text-ink shadow-sm"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Package className="h-4 w-4" />
          <span>المنتجات ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors ${
            activeTab === "orders"
              ? "bg-white text-ink shadow-sm"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>الطلبات ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("stores")}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors ${
            activeTab === "stores"
              ? "bg-white text-ink shadow-sm"
              : "text-ink-muted hover:text-ink"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>متاجري ({stores.length})</span>
        </button>
      </div>

      {/* تبويب المنتجات */}
      {activeTab === "products" && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["ALL", "الكل"],
                ["PUBLISHED", "منشور"],
                ["PENDING_REVIEW", "قيد المراجعة"],
                ["DRAFT", "مسودة"],
                ["ARCHIVED", "مؤرشف"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setProductStatusFilter(value)}
                className={`min-h-[38px] rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  productStatusFilter === value
                    ? "border-ink bg-ink text-sand-50"
                    : "border-sand-200 bg-white text-ink-muted hover:border-clay"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-sand-200 bg-white p-8 text-center">
              <Package className="mx-auto h-8 w-8 text-ink-soft" />
              <p className="mt-3 text-sm font-semibold text-ink">
                لا توجد منتجات مطابقة حالياً
              </p>
              {canCreateProducts && (
                <button
                  type="button"
                  onClick={openAddProductForm}
                  className="mt-4 inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-ink px-5 text-xs font-semibold text-sand-50 hover:bg-clay"
                >
                  <Plus className="h-4 w-4" />
                  <span>أضف أول منتج لك</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredProducts.map((product) => {
                const statusMeta = PRODUCT_STATUS_META[product.status];
                const isStockBusy = busyKey === `stock:${product.id}`;
                return (
                  <article
                    key={product.id}
                    className="flex flex-col gap-4 rounded-2xl border border-sand-200 bg-white p-4"
                  >
                    <div className="flex gap-3.5">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                        <img
                          src={product.images[0]?.url ?? "/images/hero-craft.jpg"}
                          alt={product.images[0]?.alt ?? product.title}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                          <span className="text-[11px] text-ink-soft">
                            {product.category.nameAr}
                          </span>
                        </div>
                        <h3 className="truncate text-sm font-bold text-ink">
                          {product.title}
                        </h3>
                        <p className="text-xs text-ink-muted">
                          {formatMad(product.priceMad)} / {product.unitLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand-100 pt-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-ink-muted">
                          المخزون:
                        </span>
                        <div className="inline-flex items-center rounded-full border border-sand-200 bg-sand-50">
                          <button
                            type="button"
                            disabled={isStockBusy || product.stock === 0}
                            onClick={() => void handleQuickStockChange(product, -1)}
                            aria-label="إنقاص المخزون"
                            className="flex h-9 w-9 items-center justify-center text-ink hover:text-clay disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span
                            dir="ltr"
                            className="min-w-[32px] text-center text-sm font-bold text-ink"
                          >
                            {product.stock}
                          </span>
                          <button
                            type="button"
                            disabled={isStockBusy}
                            onClick={() => void handleQuickStockChange(product, 1)}
                            aria-label="زيادة المخزون"
                            className="flex h-9 w-9 items-center justify-center text-ink hover:text-clay disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProductForm(product)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-3.5 text-xs font-semibold text-ink hover:border-clay hover:text-clay"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>تعديل</span>
                        </button>
                        {product.status === "PUBLISHED" && (
                          <Link
                            href={`/products/${product.slug}`}
                            className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-sand-200 bg-white px-3 text-ink-muted hover:text-ink"
                            aria-label="معاينة صفحة المنتج"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* تبويب الطلبات */}
      {activeTab === "orders" && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["ALL", "الكل"],
                ["PENDING_CONFIRMATION", "بانتظار التأكيد"],
                ["CONFIRMED", "مؤكد"],
                ["PREPARING", "قيد التحضير"],
                ["SHIPPED", "تم الشحن"],
                ["DELIVERED", "تم التسليم"],
                ["CANCELLED", "ملغى"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setOrderStatusFilter(value)}
                className={`min-h-[38px] rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  orderStatusFilter === value
                    ? "border-ink bg-ink text-sand-50"
                    : "border-sand-200 bg-white text-ink-muted hover:border-clay"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-sand-200 bg-white p-8 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-ink-soft" />
              <p className="mt-3 text-sm font-semibold text-ink">
                لا توجد طلبات مطابقة حالياً
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status];
                const allowedNext = getAllowedNextStatuses(order);
                const whatsappMsg = `مرحباً ${order.customerName}، بخصوص طلبكم رقم ${order.orderNumber} على منصة Rawnis30 إلى ${order.shippingCity}.`;
                return (
                  <article
                    key={order.id}
                    className="rounded-2xl border border-sand-200 bg-white p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            dir="ltr"
                            className="rounded-lg border border-sand-200 bg-sand-50 px-2.5 py-0.5 font-mono text-xs font-bold text-ink"
                          >
                            {order.orderNumber}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                          {order.isMultiVendor && (
                            <span className="rounded-full border border-clay/30 bg-clay-light px-2.5 py-0.5 text-[11px] font-semibold text-clay-dark">
                              طلب مشترك — يُحدَّث عبر الإدارة
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-soft">
                          {formatDateShort(order.createdAt)} · {order.shippingCity}
                        </p>
                      </div>

                      <div className="text-end">
                        <p className="text-[11px] text-ink-soft">
                          حصة متجرك (قبل التوصيل)
                        </p>
                        <p className="text-base font-bold text-ink">
                          {formatMad(order.vendorSubtotalMad)}
                        </p>
                      </div>
                    </div>

                    {/* عناصر هذا المتجر فقط */}
                    <ul className="mt-4 divide-y divide-sand-100 rounded-xl border border-sand-100 bg-sand-50/60">
                      {order.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink">
                              {item.productTitle}
                            </p>
                            <p className="text-ink-soft">
                              {item.quantity} × {formatMad(item.unitPriceMad)} (
                              {item.unitLabel})
                            </p>
                          </div>
                          <span className="shrink-0 font-bold text-ink">
                            {formatMad(item.lineTotalMad)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* بيانات العميل + أزرار التواصل وتحديث الحالة */}
                    <div className="mt-4 flex flex-col gap-3 border-t border-sand-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                        <span className="font-semibold text-ink">
                          {order.customerName}
                        </span>
                        <a
                          href={`tel:${order.customerPhone}`}
                          dir="ltr"
                          className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2.5 py-1 font-medium text-ink hover:bg-sand-200"
                        >
                          <Phone className="h-3 w-3 text-clay" />
                          <span>{order.customerPhone}</span>
                        </a>
                        <a
                          href={buildWhatsAppShareUrl(whatsappMsg)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-olive-light px-2.5 py-1 font-semibold text-olive hover:bg-olive hover:text-white"
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>واتساب</span>
                        </a>
                      </div>

                      {allowedNext.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {allowedNext.map((nextStatus) => {
                            const key = `order:${order.id}:${nextStatus}`;
                            const isCancel = nextStatus === "CANCELLED";
                            return (
                              <button
                                key={nextStatus}
                                type="button"
                                disabled={busyKey !== null}
                                onClick={() =>
                                  void handleOrderTransition(order, nextStatus)
                                }
                                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors disabled:opacity-50 ${
                                  isCancel
                                    ? "border border-red-200 bg-red-50 text-red-800 hover:bg-red-100"
                                    : "bg-ink text-sand-50 hover:bg-clay"
                                }`}
                              >
                                {nextStatus === "SHIPPED" && (
                                  <Truck className="h-3.5 w-3.5" />
                                )}
                                <span>
                                  {busyKey === key
                                    ? "جاري التحديث..."
                                    : ORDER_ACTION_LABELS[nextStatus]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {order.customerNotes && (
                      <p className="mt-3 rounded-xl bg-sand-50 px-3 py-2 text-xs text-ink-muted">
                        <strong className="text-ink">ملاحظة العميل: </strong>
                        {order.customerNotes}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* تبويب متاجري */}
      {activeTab === "stores" && (
        <section className="space-y-4">
          {stores.length === 0 ? (
            <div className="rounded-2xl border border-sand-200 bg-white p-8 text-center">
              <Store className="mx-auto h-8 w-8 text-ink-soft" />
              <p className="mt-3 text-sm font-semibold text-ink">
                لا يوجد متجر مرتبط بحسابك بعد
              </p>
              <Link
                href="/vendor"
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-6 text-xs font-semibold text-sand-50 hover:bg-clay"
              >
                <span>قدّم طلب فتح متجر / تعاونية</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {stores.map((store) => {
                const statusMeta = APPLICATION_STATUS_META[store.status];
                return (
                  <article
                    key={store.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-sand-200 bg-white p-5"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono text-[11px] text-ink-soft"
                        >
                          {store.referenceCode}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-ink">{store.name}</h3>
                      <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                        <MapPin className="h-3.5 w-3.5 text-clay" />
                        <span>
                          {store.city} — {store.region}
                        </span>
                      </p>
                      <p className="text-xs leading-relaxed text-ink-soft">
                        {statusMeta.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-sand-100 pt-3 text-xs">
                      <span className="text-ink-muted">
                        المنتجات: <strong className="text-ink">{store.productsCount}</strong>
                      </span>
                      {store.status === "APPROVED" && (
                        <Link
                          href={`/stores/${store.slug}`}
                          className="inline-flex items-center gap-1 font-semibold text-clay hover:underline"
                        >
                          <span>عرض صفحة المتجر</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
