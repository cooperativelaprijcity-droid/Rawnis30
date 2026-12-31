"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Edit3,
  ImagePlus,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  ShieldAlert,
  Store,
  X,
} from "lucide-react";
import { formatMad } from "@/lib/format";
import {
  getOrderStatusLabel,
  getProductStatusLabel,
  ORDER_STATUS_META,
  PRODUCT_STATUS_META,
} from "@/lib/status-labels";
import { useLocale } from "@/modules/i18n/locale-context";
import {
  getApplicationStatusMeta,
  localizeCategoryBySlug,
  localizeRegion,
} from "@/modules/i18n/onboarding-fr";
import type { VendorApplicationStatus } from "@/modules/vendor-onboarding/types";
import type { ProductStatusValue } from "@/modules/catalog/product-review";
import type { OrderStatusValue } from "@/modules/orders/status-transitions";

type DashboardTab = "products" | "orders";

interface CurrentUser {
  id: string;
  name: string;
  role: "CUSTOMER" | "VENDOR" | "ADMIN" | "SUPER_ADMIN";
}

interface VendorStore {
  id: string;
  referenceCode: string;
  slug: string;
  name: string;
  kind: "COOPERATIVE" | "ARTISAN";
  status: VendorApplicationStatus;
  city: string;
  region: string;
  adminNotes: string | null;
  _count: { products: number };
}

interface VendorProduct {
  id: string;
  slug: string;
  title: string;
  shortSubtitle: string;
  description: string;
  originNote: string;
  priceMad: number;
  unitLabel: string;
  stock: number;
  status: ProductStatusValue;
  featured: boolean;
  storeId: string;
  store: { id: string; name: string; slug: string; status: VendorApplicationStatus };
  category: { slug: string; nameAr: string };
  images: Array<{ url: string; alt: string }>;
}

interface VendorOrder {
  id: string;
  orderNumber: string;
  status: OrderStatusValue;
  shippingCity: string;
  customerName: string;
  customerPhone: string;
  customerNotes: string | null;
  vendorSubtotalMad: number;
  isMultiVendor?: boolean;
  createdAt: string;
  items: Array<{
    id: string;
    productId: string;
    storeId: string;
    storeName: string;
    productTitle: string;
    unitLabel: string;
    unitPriceMad: number;
    quantity: number;
    lineTotalMad: number;
  }>;
}

interface CategoryOption {
  slug: string;
  nameAr: string;
}

function formatDateShort(iso: string, intlLocale: string): string {
  try {
    return new Intl.DateTimeFormat(intlLocale, {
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

export function VendorDashboard() {
  const { locale, meta: localeMeta } = useLocale();
  const isFr = locale === "fr";
  const ltrAlignClass = isFr ? "text-left" : "text-end";

  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<
    "ready" | "unauthenticated" | "db_unavailable" | "error"
  >("ready");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [stores, setStores] = useState<VendorStore[]>([]);
  const [products, setProducts] = useState<VendorProduct[]>([]);
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  const [activeTab, setActiveTab] = useState<DashboardTab>("products");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // إضافة منتج جديد
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newStoreId, setNewStoreId] = useState("");
  const [newCategorySlug, setNewCategorySlug] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newOriginNote, setNewOriginNote] = useState("");
  const [newPriceMad, setNewPriceMad] = useState("");
  const [newUnitLabel, setNewUnitLabel] = useState("");
  const [newStock, setNewStock] = useState("10");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [mediaUploadConfigured, setMediaUploadConfigured] = useState<boolean | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // تعديل سريع للمخزون
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);

  // تعديل منتج كامل
  const [editingProduct, setEditingProduct] = useState<VendorProduct | null>(
    null
  );
  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editOriginNote, setEditOriginNote] = useState("");
  const [editPriceMad, setEditPriceMad] = useState("");
  const [editUnitLabel, setEditUnitLabel] = useState("");

  const showToast = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setStatusMessage(null);

    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      if (meRes.status === 503) {
        setState("db_unavailable");
        setStatusMessage(
          isFr
            ? "La base de données PostgreSQL ou AUTH_SECRET ne sont pas encore configurés (mode démonstration)."
            : "قاعدة البيانات PostgreSQL أو AUTH_SECRET غير مضبوطين بعد (وضع العرض التجريبي)."
        );
        setLoading(false);
        return;
      }
      if (meRes.status === 401) {
        setState("unauthenticated");
        setLoading(false);
        return;
      }
      if (!meRes.ok) {
        setState("error");
        setStatusMessage(
          isFr
            ? "Impossible de vérifier votre compte actuellement."
            : "تعذر التحقق من حسابك حالياً."
        );
        setLoading(false);
        return;
      }

      const meBody = (await meRes.json()) as {
        data?: { user?: CurrentUser };
      };
      const currentUser = meBody.data?.user ?? null;
      if (!currentUser) {
        setState("unauthenticated");
        setLoading(false);
        return;
      }
      setUser(currentUser);

      const [storesRes, categoriesRes] = await Promise.all([
        fetch("/api/vendor/stores?mine=1", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
      ]);

      const storesBody = (await storesRes.json().catch(() => ({}))) as {
        data?: { stores?: VendorStore[] };
      };
      const categoriesBody = (await categoriesRes.json().catch(() => ({}))) as {
        data?: { categories?: CategoryOption[] };
      };

      const myStores = storesBody.data?.stores ?? [];
      const catList = categoriesBody.data?.categories ?? [];
      setStores(myStores);
      setCategories(catList);

      const firstApproved = myStores.find((s) => s.status === "APPROVED");
      setNewStoreId((curr) => curr || firstApproved?.id || myStores[0]?.id || "");
      setNewCategorySlug((curr) => curr || catList[0]?.slug || "");

      const canManageVendorApis =
        currentUser.role === "VENDOR" ||
        currentUser.role === "ADMIN" ||
        currentUser.role === "SUPER_ADMIN";

      if (canManageVendorApis) {
        const [productsRes, ordersRes, mediaRes] = await Promise.all([
          fetch("/api/vendor/products", { cache: "no-store" }),
          fetch("/api/vendor/orders", { cache: "no-store" }),
          fetch("/api/vendor/media/presign", { cache: "no-store" }).catch(
            () => null
          ),
        ]);

        if (productsRes.ok) {
          const productsBody = (await productsRes.json()) as {
            data?: { products?: VendorProduct[] };
          };
          const list = productsBody.data?.products ?? [];
          setProducts(list);
          setStockDrafts(
            Object.fromEntries(list.map((p) => [p.id, String(p.stock)]))
          );
        }

        if (ordersRes.ok) {
          const ordersBody = (await ordersRes.json()) as {
            data?: { orders?: VendorOrder[] };
          };
          setOrders(ordersBody.data?.orders ?? []);
        }

        if (mediaRes?.ok) {
          const mediaBody = (await mediaRes.json().catch(() => ({}))) as {
            data?: { configured?: boolean };
          };
          setMediaUploadConfigured(Boolean(mediaBody.data?.configured));
        } else {
          setMediaUploadConfigured(false);
        }
      }

      setState("ready");
    } catch {
      setState("error");
      setStatusMessage(
        isFr
          ? "Connexion au serveur impossible. Veuillez réessayer."
          : "تعذر الاتصال بالخادم حالياً. حاول مرة أخرى."
      );
    } finally {
      setLoading(false);
    }
  }, [isFr]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) void loadAll();
    });
    return () => {
      cancelled = true;
    };
  }, [loadAll]);

  const approvedStores = useMemo(
    () => stores.filter((s) => s.status === "APPROVED"),
    [stores]
  );

  const canAddProduct =
    user?.role === "ADMIN" ||
    user?.role === "SUPER_ADMIN" ||
    (user?.role === "VENDOR" && approvedStores.length > 0);

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError(null);
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      const msg = isFr
        ? "Format d'image non pris en charge. Utilisez JPG, PNG ou WebP."
        : "نوع الصورة غير مدعوم. يُسمح فقط بصيغ JPG وPNG وWebP.";
      setUploadError(msg);
      showToast("error", msg);
      return;
    }

    const maxBytes = 5 * 1024 * 1024;
    if (file.size <= 0 || file.size > maxBytes) {
      const msg = isFr
        ? "La taille de l'image doit être inférieure à 5 Mo."
        : "حجم الصورة يجب أن يكون أقل من 5 ميغابايت.";
      setUploadError(msg);
      showToast("error", msg);
      return;
    }

    if (!newStoreId) {
      const msg = isFr
        ? "Sélectionnez d'abord une boutique approuvée."
        : "اختر المتجر المعتمد أولاً قبل رفع الصورة.";
      setUploadError(msg);
      showToast("error", msg);
      return;
    }

    setUploadingImage(true);
    try {
      const presignRes = await fetch("/api/vendor/media/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId: newStoreId,
          contentType: file.type,
          sizeBytes: file.size,
          fileName: file.name,
        }),
      });

      const presignBody = (await presignRes.json().catch(() => ({}))) as {
        data?: {
          uploadUrl?: string;
          publicUrl?: string;
          requiredHeaders?: Record<string, string>;
        };
        error?: { message?: string };
      };

      if (
        !presignRes.ok ||
        !presignBody.data?.uploadUrl ||
        !presignBody.data?.publicUrl
      ) {
        const msg =
          presignBody.error?.message ??
          (isFr
            ? "Impossible de préparer le lien de téléversement."
            : "تعذر تجهيز رابط رفع الصورة حالياً.");
        setUploadError(msg);
        showToast("error", msg);
        return;
      }

      const uploadRes = await fetch(presignBody.data.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
          ...(presignBody.data.requiredHeaders ?? {}),
        },
        body: file,
      });

      if (!uploadRes.ok) {
        const msg = isFr
          ? "Échec de l'envoi vers le stockage cloud. Vérifiez la configuration CORS de R2."
          : "فشل رفع الصورة إلى التخزين السحابي. تحقق من إعدادات CORS في R2.";
        setUploadError(msg);
        showToast("error", msg);
        return;
      }

      setNewImageUrl(presignBody.data.publicUrl);
      showToast(
        "success",
        isFr ? "Image du produit téléversée." : "تم رفع صورة المنتج بنجاح."
      );
    } catch {
      const msg = isFr
        ? "Service de téléversement inaccessible pour le moment."
        : "تعذر الاتصال بخدمة رفع الصور حالياً.";
      setUploadError(msg);
      showToast("error", msg);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/vendor/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId: newStoreId,
          categorySlug: newCategorySlug,
          title: newTitle,
          shortSubtitle: newSubtitle,
          description: newDescription,
          originNote: newOriginNote,
          priceMad: Number(newPriceMad),
          unitLabel: newUnitLabel,
          stock: Number(newStock),
          imageUrl: newImageUrl.trim(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: { message?: string; details?: Record<string, string[]> };
      };
      if (!res.ok) {
        const firstDetail = body.error?.details
          ? Object.values(body.error.details).flat()[0]
          : undefined;
        showToast(
          "error",
          firstDetail ??
            body.error?.message ??
            (isFr ? "Impossible d'ajouter le produit." : "تعذر إضافة المنتج.")
        );
        return;
      }

      showToast(
        "success",
        isFr
          ? "Produit ajouté et envoyé en révision (PENDING_REVIEW)."
          : "تمت إضافة المنتج بنجاح وإرساله لمراجعة الإدارة (PENDING_REVIEW)."
      );
      setNewTitle("");
      setNewSubtitle("");
      setNewDescription("");
      setNewOriginNote("");
      setNewPriceMad("");
      setNewUnitLabel("");
      setNewStock("10");
      setNewImageUrl("");
      setShowAddForm(false);
      await loadAll();
    } catch {
      showToast(
        "error",
        isFr
          ? "Connexion au serveur impossible pour ajouter le produit."
          : "تعذر الاتصال بالخادم لإضافة المنتج."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStockSave = async (product: VendorProduct) => {
    const raw = stockDrafts[product.id];
    const parsedStock = Number(raw);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      showToast(
        "error",
        isFr
          ? "Saisissez un nombre entier positif ou zéro."
          : "أدخل عدداً صحيحاً للمخزون (0 أو أكثر)."
      );
      return;
    }

    setBusyProductId(product.id);
    try {
      const res = await fetch(`/api/vendor/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: parsedStock }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      if (!res.ok) {
        showToast(
          "error",
          body.error?.message ??
            (isFr ? "Impossible de mettre à jour le stock." : "تعذر تحديث المخزون.")
        );
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, stock: parsedStock } : p))
      );
      showToast(
        "success",
        product.status === "PUBLISHED"
          ? isFr
            ? "Stock mis à jour. Le produit reste publié."
            : "تم تحديث المخزون وبقي المنتج منشوراً للعملاء."
          : isFr
            ? "Stock mis à jour."
            : "تم تحديث المخزون بنجاح."
      );
    } catch {
      showToast(
        "error",
        isFr ? "Connexion au serveur impossible." : "تعذر الاتصال بالخادم."
      );
    } finally {
      setBusyProductId(null);
    }
  };

  const openEditModal = (product: VendorProduct) => {
    setEditingProduct(product);
    setEditTitle(product.title);
    setEditSubtitle(product.shortSubtitle);
    setEditDescription(product.description);
    setEditOriginNote(product.originNote);
    setEditPriceMad(String(product.priceMad));
    setEditUnitLabel(product.unitLabel);
  };

  const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingProduct) return;

    setBusyProductId(editingProduct.id);
    try {
      const res = await fetch(`/api/vendor/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          shortSubtitle: editSubtitle,
          description: editDescription,
          originNote: editOriginNote,
          priceMad: Number(editPriceMad),
          unitLabel: editUnitLabel,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        data?: { product?: { status?: ProductStatusValue } };
        error?: { message?: string; details?: Record<string, string[]> };
      };
      if (!res.ok) {
        const firstDetail = body.error?.details
          ? Object.values(body.error.details).flat()[0]
          : undefined;
        showToast(
          "error",
          firstDetail ??
            body.error?.message ??
            (isFr
              ? "Impossible d'enregistrer les modifications."
              : "تعذر حفظ تعديلات المنتج.")
        );
        return;
      }

      const returnedStatus = body.data?.product?.status;
      showToast(
        "success",
        editingProduct.status === "PUBLISHED" &&
          returnedStatus === "PENDING_REVIEW"
          ? isFr
            ? "Modifications enregistrées. Produit renvoyé en révision (PENDING_REVIEW)."
            : "تم حفظ التعديلات وإعادة المنتج إلى مراجعة الإدارة (PENDING_REVIEW)."
          : isFr
            ? "Modifications du produit enregistrées."
            : "تم حفظ تعديلات المنتج بنجاح."
      );
      setEditingProduct(null);
      await loadAll();
    } catch {
      showToast(
        "error",
        isFr ? "Connexion au serveur impossible." : "تعذر الاتصال بالخادم."
      );
    } finally {
      setBusyProductId(null);
    }
  };

  const handleAdvanceOrder = async (
    orderId: string,
    nextStatus: "PREPARING" | "SHIPPED"
  ) => {
    setBusyOrderId(orderId);
    try {
      const res = await fetch(`/api/vendor/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: { code?: string; message?: string };
      };
      if (!res.ok) {
        showToast(
          "error",
          body.error?.message ??
            (isFr
              ? "Impossible de mettre à jour le statut de la commande."
              : "تعذر تحديث حالة الطلب.")
        );
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
      const nextLabel = getOrderStatusLabel(nextStatus, locale);
      showToast(
        "success",
        isFr
          ? `Statut de la commande mis à jour : « ${nextLabel} ».`
          : `تم تحديث حالة الطلب إلى «${nextLabel}».`
      );
    } catch {
      showToast(
        "error",
        isFr ? "Connexion au serveur impossible." : "تعذر الاتصال بالخادم."
      );
    } finally {
      setBusyOrderId(null);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-sand-200 bg-white p-8 text-center text-sm text-ink-muted">
        {isFr
          ? "Chargement du tableau de bord vendeur..."
          : "جاري تحميل بيانات لوحة البائع..."}
      </div>
    );
  }

  if (state === "db_unavailable" || state === "error") {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div className="space-y-3 text-sm leading-relaxed">
            <p className="font-bold">
              {isFr
                ? "Espace vendeur indisponible en mode démo sans base de données"
                : "لوحة البائع غير متاحة في الوضع التجريبي بدون قاعدة بيانات"}
            </p>
            <p>{statusMessage}</p>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/vendor"
                className="inline-flex min-h-[40px] items-center rounded-full bg-ink px-4 text-xs font-semibold text-sand-50 hover:bg-clay"
              >
                {isFr ? "Formulaire d'inscription" : "نموذج انضمام البائع"}
              </Link>
              <button
                type="button"
                onClick={() => void loadAll()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-amber-300 bg-white px-4 text-xs font-semibold text-amber-900"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{isFr ? "Réessayer" : "إعادة المحاولة"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (state === "unauthenticated") {
    return (
      <div className="rounded-2xl border border-sand-200 bg-white p-8 text-center">
        <Store className="mx-auto h-10 w-10 text-clay" />
        <h2 className="mt-4 text-xl font-bold text-ink">
          {isFr ? "Connexion requise" : "تسجيل الدخول مطلوب"}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          {isFr ? (
            <>
              Connectez-vous pour suivre votre boutique et gérer vos produits,
              votre stock et vos commandes <span dir="ltr">COD</span>.
            </>
          ) : (
            <>
              سجّل دخولك للوصول إلى حالة متجرك وإدارة المنتجات والمخزون وطلبات{" "}
              <span dir="ltr">COD</span>.
            </>
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 hover:bg-clay"
          >
            {isFr ? "Se connecter" : "تسجيل الدخول"}
          </Link>
          <Link
            href="/vendor"
            className="inline-flex min-h-[44px] items-center rounded-full border border-sand-300 bg-white px-6 text-sm font-semibold text-ink hover:border-clay hover:text-clay"
          >
            {isFr ? "Nouvelle demande" : "طلب انضمام جديد"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-olive/30 bg-olive-light text-olive"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">
            {isFr ? "Mes boutiques et demandes" : "متاجري وطلبات الانضمام"}
          </h2>
          <Link
            href="/vendor"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-sand-200 bg-white px-3.5 text-xs font-semibold text-ink hover:border-clay hover:text-clay"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>
              {isFr ? "Nouvelle demande" : "إرسال طلب متجر جديد"}
            </span>
          </Link>
        </div>

        {stores.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-6 text-center text-sm text-ink-muted">
            {isFr
              ? "Aucune boutique ou demande associée à votre compte. "
              : "لا يوجد أي متجر أو طلب انضمام مرتبط بحسابك بعد. "}
            <Link href="/vendor" className="font-semibold text-clay underline">
              {isFr ? "Soumettre une demande" : "قدّم طلب الانضمام الآن"}
            </Link>
            .
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {stores.map((store) => {
              const meta = getApplicationStatusMeta(store.status, locale);
              return (
                <div
                  key={store.id}
                  className="rounded-2xl border border-sand-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-ink">{store.name}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {store.city} · {localizeRegion(store.region, locale)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                    >
                      {meta.shortLabel}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
                    <span dir="ltr" className="font-mono">
                      {store.referenceCode}
                    </span>
                    <span>
                      {isFr ? "Produits :" : "المنتجات:"} {store._count.products}
                    </span>
                  </div>
                  {store.adminNotes && (
                    <p className="mt-2 rounded-xl bg-sand-50 p-2.5 text-xs text-ink-muted">
                      {isFr ? "Note admin :" : "ملاحظة الإدارة:"}{" "}
                      {store.adminNotes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {user &&
        (user.role === "VENDOR" ||
          user.role === "ADMIN" ||
          user.role === "SUPER_ADMIN") && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label={
                  isFr ? "Sections vendeur" : "أقسام لوحة البائع"
                }
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "products"}
                  onClick={() => setActiveTab("products")}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                    activeTab === "products"
                      ? "border-ink bg-ink text-sand-50"
                      : "border-sand-200 bg-white text-ink-muted hover:text-ink"
                  }`}
                >
                  <Package className="h-4 w-4" />
                  <span>
                    {isFr
                      ? `Produits (${products.length})`
                      : `المنتجات (${products.length})`}
                  </span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "orders"}
                  onClick={() => setActiveTab("orders")}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                    activeTab === "orders"
                      ? "border-ink bg-ink text-sand-50"
                      : "border-sand-200 bg-white text-ink-muted hover:text-ink"
                  }`}
                >
                  <ClipboardList className="h-4 w-4" />
                  <span>
                    {isFr
                      ? `Commandes (${orders.length})`
                      : `الطلبات (${orders.length})`}
                  </span>
                </button>
              </div>

              {activeTab === "products" && canAddProduct && (
                <button
                  type="button"
                  onClick={() => setShowAddForm((v) => !v)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-clay px-4 text-sm font-semibold text-white hover:bg-clay-dark"
                >
                  <Plus className="h-4 w-4" />
                  <span>
                    {showAddForm
                      ? isFr
                        ? "Masquer le formulaire"
                        : "إخفاء النموذج"
                      : isFr
                        ? "Ajouter un produit"
                        : "إضافة منتج"}
                  </span>
                </button>
              )}
            </div>

            {activeTab === "products" && (
              <div className="space-y-4">
                {showAddForm && (
                  <form
                    onSubmit={handleCreateProduct}
                    className="space-y-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-soft"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-ink">
                        {isFr
                          ? "Ajouter un produit (soumis à validation avant publication)"
                          : "إضافة منتج جديد (يُرسل للمراجعة قبل النشر)"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="rounded-full p-1.5 text-ink-soft hover:bg-sand-100"
                        aria-label={isFr ? "Fermer" : "إغلاق"}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-ink">
                          {isFr ? "Boutique approuvée *" : "المتجر المعتمد *"}
                        </label>
                        <select
                          required
                          value={newStoreId}
                          onChange={(e) => setNewStoreId(e.target.value)}
                          className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
                        >
                          {(user.role === "ADMIN" || user.role === "SUPER_ADMIN"
                            ? stores
                            : approvedStores
                          ).map((store) => (
                            <option key={store.id} value={store.id}>
                              {store.name} ({store.city})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-ink">
                          {isFr ? "Catégorie *" : "التصنيف *"}
                        </label>
                        <select
                          required
                          value={newCategorySlug}
                          onChange={(e) => setNewCategorySlug(e.target.value)}
                          className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
                        >
                          {categories.map((cat) => (
                            <option key={cat.slug} value={cat.slug}>
                              {localizeCategoryBySlug(
                                cat.slug,
                                cat.nameAr,
                                locale
                              )}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        required
                        minLength={3}
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder={
                          isFr ? "Nom du produit *" : "اسم المنتج *"
                        }
                        className="min-h-[44px] rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
                      />
                      <input
                        required
                        minLength={3}
                        value={newSubtitle}
                        onChange={(e) => setNewSubtitle(e.target.value)}
                        placeholder={
                          isFr
                            ? "Sous-titre court (ex. pression à froid) *"
                            : "وصف قصير (مثال: معصور على البارد) *"
                        }
                        className="min-h-[44px] rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
                      />
                      <input
                        required
                        minLength={2}
                        value={newOriginNote}
                        onChange={(e) => setNewOriginNote(e.target.value)}
                        placeholder={
                          isFr ? "Origine / Région *" : "المصدر / المنطقة *"
                        }
                        className="min-h-[44px] rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
                      />
                      <input
                        required
                        value={newUnitLabel}
                        onChange={(e) => setNewUnitLabel(e.target.value)}
                        placeholder={
                          isFr
                            ? "Unité (ex. 250 ml, 500 g, pièce) *"
                            : "الوحدة (مثال: 250 مل، 500 غ، قطعة) *"
                        }
                        className="min-h-[44px] rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
                      />
                      <input
                        required
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={newPriceMad}
                        onChange={(e) => setNewPriceMad(e.target.value)}
                        placeholder={
                          isFr ? "Prix en MAD *" : "السعر بالدرهم (MAD) *"
                        }
                        className="min-h-[44px] rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
                      />
                      <input
                        required
                        type="number"
                        min="0"
                        step="1"
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                        placeholder={
                          isFr ? "Quantité disponible *" : "الكمية المتوفرة *"
                        }
                        className="min-h-[44px] rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
                      />
                    </div>

                    <textarea
                      required
                      minLength={15}
                      rows={3}
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder={
                        isFr
                          ? "Description complète et méthode de fabrication (15 caractères min.) *"
                          : "وصف كامل للمنتج وطريقة التحضير أو الصنع (15 حرفاً على الأقل) *"
                      }
                      className="w-full rounded-xl border border-sand-300 bg-sand-50 p-3 text-sm"
                    />

                    <div className="space-y-3 rounded-xl border border-sand-200 bg-sand-50/70 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-ink">
                          {isFr
                            ? "Image du produit (JPG / PNG / WebP — jusqu'à 5 Mo)"
                            : "صورة المنتج (JPG / PNG / WebP — حتى 5 ميغابايت)"}
                        </p>
                        <label
                          className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                            mediaUploadConfigured && !uploadingImage
                              ? "border-clay bg-white text-clay hover:bg-clay hover:text-white"
                              : "cursor-not-allowed border-sand-200 bg-sand-100 text-ink-soft"
                          }`}
                        >
                          {uploadingImage ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ImagePlus className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {uploadingImage
                              ? isFr
                                ? "Téléversement..."
                                : "جاري الرفع..."
                              : isFr
                                ? "Importer (Cloudflare R2)"
                                : "رفع من الهاتف (Cloudflare R2)"}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageFileChange}
                            disabled={!mediaUploadConfigured || uploadingImage}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      {mediaUploadConfigured === false && (
                        <p className="text-[11px] leading-relaxed text-ink-soft">
                          {isFr ? (
                            <>
                              Le module d&apos;envoi direct via{" "}
                              <span dir="ltr">Cloudflare R2</span> est prêt et attend
                              la configuration des variables dans{" "}
                              <span dir="ltr">Vercel</span> (offre gratuite). Vous
                              pouvez coller une URL <span dir="ltr">https://</span> en
                              option.
                            </>
                          ) : (
                            <>
                              وحدة الرفع المباشر عبر{" "}
                              <span dir="ltr">Cloudflare R2</span> جاهزة برمجياً،
                              وبانتظار ضبط مفاتيح البيئة في{" "}
                              <span dir="ltr">Vercel</span> (خطة مجانية بدون تفعيل
                              مدفوع). يمكنك حالياً لصق رابط صورة{" "}
                              <span dir="ltr">https://</span> اختيارياً.
                            </>
                          )}
                        </p>
                      )}

                      {uploadError && (
                        <p className="text-xs font-medium text-red-700">
                          {uploadError}
                        </p>
                      )}

                      <input
                        type="url"
                        dir="ltr"
                        value={newImageUrl}
                        onChange={(e) => setNewImageUrl(e.target.value)}
                        placeholder={
                          isFr
                            ? "URL de l'image (https://...) — optionnel"
                            : "رابط صورة المنتج (https://...) — اختياري حالياً"
                        }
                        className={`min-h-[44px] w-full rounded-xl border border-sand-300 bg-white px-3 text-sm ${ltrAlignClass}`}
                      />

                      {/^https?:\/\//i.test(newImageUrl.trim()) && (
                        <div className="flex items-center gap-3 rounded-lg border border-sand-200 bg-white p-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={newImageUrl.trim()}
                            alt={
                              newTitle ||
                              (isFr
                                ? "Aperçu de l'image du produit"
                                : "معاينة صورة المنتج")
                            }
                            className="h-14 w-14 shrink-0 rounded-lg border border-sand-200 object-cover"
                          />
                          <p
                            className="min-w-0 flex-1 truncate text-xs text-ink-muted"
                            dir="ltr"
                          >
                            {newImageUrl.trim()}
                          </p>
                          <button
                            type="button"
                            onClick={() => setNewImageUrl("")}
                            aria-label={
                              isFr
                                ? "Supprimer l'URL de l'image"
                                : "إزالة رابط الصورة"
                            }
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full text-ink-soft hover:bg-sand-100 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || uploadingImage}
                      className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 hover:bg-clay disabled:opacity-60 sm:w-auto"
                    >
                      {submitting
                        ? isFr
                          ? "Ajout en cours..."
                          : "جاري الإضافة..."
                        : uploadingImage
                          ? isFr
                            ? "Attendez la fin du téléversement..."
                            : "انتظر اكتمال رفع الصورة..."
                          : isFr
                            ? "Soumettre pour révision"
                            : "إرسال المنتج للمراجعة"}
                    </button>
                  </form>
                )}

                {products.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-8 text-center text-sm text-ink-muted">
                    {isFr
                      ? "Aucun produit ajouté pour le moment. Appuyez sur « Ajouter un produit » pour commencer."
                      : "لا توجد منتجات مضافة بعد. اضغط على «إضافة منتج» للبدء."}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {products.map((product) => {
                      const meta = PRODUCT_STATUS_META[product.status];
                      const busy = busyProductId === product.id;
                      const catLabel = localizeCategoryBySlug(
                        product.category.slug,
                        product.category.nameAr,
                        locale
                      );
                      return (
                        <div
                          key={product.id}
                          className="rounded-2xl border border-sand-200 bg-white p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-bold text-ink">
                                  {product.title}
                                </p>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                                >
                                  {getProductStatusLabel(product.status, locale)}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-ink-muted">
                                {catLabel} · {product.unitLabel} ·{" "}
                                <strong className="text-ink">
                                  {formatMad(product.priceMad, locale)}
                                </strong>
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand-200 bg-sand-50 px-3.5 text-xs font-semibold text-ink hover:border-clay hover:text-clay"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>{isFr ? "Modifier" : "تعديل البيانات"}</span>
                            </button>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-sand-100 pt-3">
                            <label
                              htmlFor={`stock-${product.id}`}
                              className="text-xs font-medium text-ink-muted"
                            >
                              {isFr
                                ? "Stock disponible :"
                                : "المخزون المتوفر:"}
                            </label>
                            <input
                              id={`stock-${product.id}`}
                              type="number"
                              min="0"
                              step="1"
                              value={
                                stockDrafts[product.id] ?? String(product.stock)
                              }
                              onChange={(e) =>
                                setStockDrafts((prev) => ({
                                  ...prev,
                                  [product.id]: e.target.value,
                                }))
                              }
                              className="min-h-[40px] w-24 rounded-xl border border-sand-300 bg-sand-50 px-3 text-center text-sm font-semibold"
                            />
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleQuickStockSave(product)}
                              className="inline-flex min-h-[40px] items-center rounded-full bg-olive px-4 text-xs font-semibold text-white hover:bg-ink disabled:opacity-60"
                            >
                              {busy
                                ? isFr
                                  ? "Enregistrement..."
                                  : "جاري الحفظ..."
                                : isFr
                                  ? "Enregistrer"
                                  : "حفظ المخزون"}
                            </button>
                            <span className="text-[11px] text-ink-soft">
                              {isFr
                                ? "Modifier le stock ne masque pas le produit publié."
                                : "تعديل المخزون لا يخفي المنتج المنشور."}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "orders" && (
              <div className="space-y-3">
                {orders.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-8 text-center text-sm text-ink-muted">
                    {isFr
                      ? "Aucune commande associée à votre boutique pour le moment."
                      : "لا توجد طلبات مرتبطة بمتجرك حتى الآن."}
                  </div>
                ) : (
                  orders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status];
                    const busy = busyOrderId === order.id;
                    const isAdmin =
                      user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
                    const blockedMultiVendor =
                      Boolean(order.isMultiVendor) && !isAdmin;
                    return (
                      <div
                        key={order.id}
                        className="space-y-3 rounded-2xl border border-sand-200 bg-white p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p
                                dir="ltr"
                                className="font-mono text-sm font-bold text-ink"
                              >
                                {order.orderNumber}
                              </p>
                              {order.isMultiVendor && (
                                <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                                  {isFr
                                    ? "Commande partagée — gérée par l'admin"
                                    : "طلب مشترك — يُدار من الإدارة"}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-ink-muted">
                              {order.customerName} · {order.shippingCity} ·{" "}
                              {formatDateShort(
                                order.createdAt,
                                localeMeta.intlLocale
                              )}
                            </p>
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                          >
                            {getOrderStatusLabel(order.status, locale)}
                          </span>
                        </div>

                        <ul className="space-y-1 rounded-xl bg-sand-50 p-3 text-xs text-ink-muted">
                          {order.items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-center justify-between gap-2"
                            >
                              <span>
                                {item.productTitle} × {item.quantity} (
                                {item.unitLabel})
                              </span>
                              <span className="font-semibold text-ink">
                                {formatMad(item.lineTotalMad, locale)}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-ink-muted">
                            {isFr ? "Total de votre boutique :" : "مجموع متجرك:"}{" "}
                            <strong className="text-ink">
                              {formatMad(order.vendorSubtotalMad, locale)}
                            </strong>
                          </span>

                          {blockedMultiVendor ? (
                            <span className="text-[11px] font-medium text-amber-900">
                              {isFr
                                ? "Le statut de cette commande partagée est géré uniquement par l'administration."
                                : "يُنسّق تحديث حالة هذا الطلب المشترك من طرف الإدارة فقط."}
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {order.status === "CONFIRMED" && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    void handleAdvanceOrder(order.id, "PREPARING")
                                  }
                                  className="inline-flex min-h-[40px] items-center rounded-full bg-ink px-4 text-xs font-semibold text-sand-50 hover:bg-clay disabled:opacity-60"
                                >
                                  {isFr ? "Préparer" : "بدء التجهيز"}
                                </button>
                              )}
                              {order.status === "PREPARING" && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    void handleAdvanceOrder(order.id, "SHIPPED")
                                  }
                                  className="inline-flex min-h-[40px] items-center rounded-full bg-olive px-4 text-xs font-semibold text-white hover:bg-ink disabled:opacity-60"
                                >
                                  {isFr ? "Confirmer l'expédition" : "تأكيد الشحن"}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </>
        )}

      {editingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-3 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={
            isFr ? "Modifier le produit" : "تعديل بيانات المنتج"
          }
        >
          <form
            onSubmit={handleSaveEdit}
            className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-3xl bg-white p-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-ink">
                {isFr
                  ? `Modifier « ${editingProduct.title} »`
                  : `تعديل «${editingProduct.title}»`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-full p-1.5 text-ink-soft hover:bg-sand-100"
                aria-label={isFr ? "Fermer" : "إغلاق"}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {editingProduct.status === "PUBLISHED" && (
              <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                {isFr
                  ? "Attention : modifier le prix, le titre ou la description d'un produit publié le remet automatiquement « En attente de révision »."
                  : "تنبيه: تعديل السعر أو الوصف أو العنوان لمنتج منشور يعيده تلقائياً إلى «بانتظار المراجعة» لحماية العملاء."}
              </p>
            )}

            <input
              required
              minLength={3}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder={isFr ? "Nom du produit" : "اسم المنتج"}
              className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
            />
            <input
              required
              minLength={3}
              value={editSubtitle}
              onChange={(e) => setEditSubtitle(e.target.value)}
              placeholder={isFr ? "Sous-titre court" : "وصف قصير"}
              className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                type="number"
                step="0.01"
                min="0.01"
                value={editPriceMad}
                onChange={(e) => setEditPriceMad(e.target.value)}
                placeholder={isFr ? "Prix (MAD)" : "السعر (MAD)"}
                className="min-h-[44px] rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
              />
              <input
                required
                value={editUnitLabel}
                onChange={(e) => setEditUnitLabel(e.target.value)}
                placeholder={isFr ? "Unité" : "الوحدة"}
                className="min-h-[44px] rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
              />
            </div>
            <input
              required
              minLength={2}
              value={editOriginNote}
              onChange={(e) => setEditOriginNote(e.target.value)}
              placeholder={isFr ? "Origine / Région" : "المصدر / المنطقة"}
              className="min-h-[44px] w-full rounded-xl border border-sand-300 bg-sand-50 px-3 text-sm"
            />
            <textarea
              required
              minLength={15}
              rows={3}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder={isFr ? "Description complète" : "الوصف الكامل"}
              className="w-full rounded-xl border border-sand-300 bg-sand-50 p-3 text-sm"
            />

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="min-h-[42px] rounded-full border border-sand-300 px-4 text-xs font-semibold text-ink"
              >
                {isFr ? "Annuler" : "إلغاء"}
              </button>
              <button
                type="submit"
                disabled={busyProductId === editingProduct.id}
                className="min-h-[42px] rounded-full bg-ink px-5 text-xs font-semibold text-sand-50 hover:bg-clay disabled:opacity-60"
              >
                {busyProductId === editingProduct.id
                  ? isFr
                    ? "Enregistrement..."
                    : "جاري الحفظ..."
                  : isFr
                    ? "Enregistrer"
                    : "حفظ التعديلات"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
