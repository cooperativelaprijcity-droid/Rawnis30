"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Package,
  RefreshCw,
  Star,
} from "lucide-react";
import { formatMad } from "@/lib/format";
import { getProductStatusLabel, PRODUCT_STATUS_META } from "@/lib/status-labels";
import type { ProductStatusValue } from "@/modules/catalog/product-review";
import { useLocale } from "@/modules/i18n/locale-context";
import { localizeCategoryBySlug } from "@/modules/i18n/onboarding-fr";

interface AdminProductItem {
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
  isDemo: boolean;
  store: {
    id: string;
    name: string;
    slug: string;
    city: string;
    status: string;
  };
  category: {
    slug: string;
    nameAr: string;
  };
  images: Array<{ url: string; alt: string }>;
}

type ProductFilter = "ALL" | ProductStatusValue;

export function AdminProductsPanel({
  dataSource,
  onAuditChanged,
}: {
  dataSource: "demo" | "api";
  onAuditChanged?: () => void;
}) {
  const { locale } = useLocale();
  const isFr = locale === "fr";

  const [products, setProducts] = useState<AdminProductItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<ProductFilter>("PENDING_REVIEW");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadProducts = useCallback(async () => {
    if (dataSource !== "api") return;
    setLoading(true);
    try {
      const query = statusFilter === "ALL" ? "" : `?status=${statusFilter}`;
      const res = await fetch(`/api/admin/products${query}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          error?: { message?: string };
        };
        setFeedback({
          type: "error",
          text:
            body.error?.message ??
            (isFr
              ? "Impossible de charger la liste des produits."
              : "تعذر قراءة قائمة المنتجات."),
        });
        return;
      }
      const body = (await res.json()) as {
        data?: { products?: AdminProductItem[] };
      };
      setProducts(body.data?.products ?? []);
    } catch {
      setFeedback({
        type: "error",
        text: isFr ? "Connexion au serveur impossible." : "تعذر الاتصال بالخادم.",
      });
    } finally {
      setLoading(false);
    }
  }, [dataSource, statusFilter, isFr]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) void loadProducts();
    });
    return () => {
      cancelled = true;
    };
  }, [loadProducts]);

  const handleUpdateProduct = async (
    product: AdminProductItem,
    payload: { status?: ProductStatusValue; featured?: boolean }
  ) => {
    setBusyId(product.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text:
            body.error?.message ??
            (isFr
              ? "Impossible de mettre à jour le statut du produit."
              : "تعذر تحديث حالة المنتج."),
        });
        return;
      }

      const nextStatusLabel = payload.status
        ? getProductStatusLabel(payload.status, locale)
        : "";
      setFeedback({
        type: "success",
        text: payload.status
          ? isFr
            ? `Statut de « ${product.title} » mis à jour : « ${nextStatusLabel} ».`
            : `تم تحديث حالة «${product.title}» إلى «${nextStatusLabel}».`
          : isFr
            ? `Mise en avant de « ${product.title} » mise à jour.`
            : `تم تحديث إبراز المنتج «${product.title}».`,
      });
      onAuditChanged?.();
      await loadProducts();
    } catch {
      setFeedback({
        type: "error",
        text: isFr ? "Connexion au serveur impossible." : "تعذر الاتصال بالخادم.",
      });
    } finally {
      setBusyId(null);
    }
  };

  if (dataSource !== "api") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        {isFr ? (
          <>
            La modération et la publication des produits nécessitent la connexion à{" "}
            <span dir="ltr">PostgreSQL</span> et une session{" "}
            <span dir="ltr">ADMIN</span>.
          </>
        ) : (
          <>
            مراجعة ونشر المنتجات تتطلب الاتصال بقاعدة البيانات الحية (
            <span dir="ltr">PostgreSQL</span>) وتسجيل الدخول بحساب{" "}
            <span dir="ltr">ADMIN</span>.
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
          {(
            [
              {
                key: "PENDING_REVIEW",
                label: getProductStatusLabel("PENDING_REVIEW", locale),
              },
              {
                key: "PUBLISHED",
                label: getProductStatusLabel("PUBLISHED", locale),
              },
              { key: "DRAFT", label: getProductStatusLabel("DRAFT", locale) },
              {
                key: "ARCHIVED",
                label: getProductStatusLabel("ARCHIVED", locale),
              },
              { key: "ALL", label: isFr ? "Tous" : "الكل" },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setStatusFilter(item.key)}
              className={`min-h-[36px] shrink-0 rounded-full px-3.5 text-xs font-medium transition-colors ${
                statusFilter === item.key
                  ? "bg-clay text-white"
                  : "border border-sand-200 bg-white text-ink-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void loadProducts()}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-3.5 text-xs font-semibold text-ink hover:border-clay"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{isFr ? "Actualiser" : "تحديث"}</span>
        </button>
      </div>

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

      {loading ? (
        <div className="rounded-2xl border border-sand-200 bg-white p-8 text-center text-sm text-ink-muted">
          {isFr ? "Chargement des produits..." : "جاري تحميل المنتجات..."}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-8 text-center text-sm text-ink-muted">
          <Package className="mx-auto mb-2 h-6 w-6 text-ink-soft" />
          {isFr
            ? "Aucun produit pour ce filtre actuellement."
            : "لا توجد منتجات ضمن هذا الفلتر حالياً."}
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => {
            const meta = PRODUCT_STATUS_META[product.status];
            const busy = busyId === product.id;
            const catLabel = localizeCategoryBySlug(
              product.category.slug,
              product.category.nameAr,
              locale
            );
            return (
              <div
                key={product.id}
                className="space-y-3 rounded-2xl border border-sand-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-ink">{product.title}</p>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                      >
                        {getProductStatusLabel(product.status, locale)}
                      </span>
                      {product.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-clay/30 bg-clay/10 px-2 py-0.5 text-[11px] font-semibold text-clay">
                          <Star className="h-3 w-3" />
                          {isFr ? "En vedette" : "مبرز"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-muted">
                      {product.store.name} ({product.store.city}) · {catLabel} ·{" "}
                      {formatMad(product.priceMad, locale)} / {product.unitLabel} ·{" "}
                      {isFr ? "Stock :" : "المخزون:"} {product.stock}
                    </p>
                    <p className="text-xs leading-relaxed text-ink-soft">
                      {isFr ? "Origine :" : "المصدر:"} {product.originNote} —{" "}
                      {product.shortSubtitle}
                    </p>
                    {product.store.status !== "APPROVED" && (
                      <p className="text-xs font-medium text-amber-800">
                        {isFr
                          ? `Attention : la boutique est au statut ${product.store.status} — approuvez d'abord la boutique avant de publier.`
                          : `تنبيه: المتجر بحالة ${product.store.status} — اعتمد المتجر أولاً قبل النشر.`}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-sand-100 pt-3">
                  {product.status !== "PUBLISHED" && (
                    <button
                      type="button"
                      disabled={busy || product.store.status !== "APPROVED"}
                      onClick={() =>
                        void handleUpdateProduct(product, { status: "PUBLISHED" })
                      }
                      className="min-h-[40px] rounded-full bg-olive px-4 text-xs font-semibold text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isFr ? "Approuver et publier" : "موافقة ونشر"}
                    </button>
                  )}

                  {product.status !== "PENDING_REVIEW" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void handleUpdateProduct(product, {
                          status: "PENDING_REVIEW",
                        })
                      }
                      className="min-h-[40px] rounded-full border border-amber-300 bg-amber-50 px-4 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                    >
                      {isFr ? "Remettre en révision" : "إعادة للمراجعة"}
                    </button>
                  )}

                  {product.status !== "ARCHIVED" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void handleUpdateProduct(product, { status: "ARCHIVED" })
                      }
                      className="min-h-[40px] rounded-full border border-red-200 bg-red-50 px-4 text-xs font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50"
                    >
                      {isFr ? "Archiver" : "أرشفة"}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void handleUpdateProduct(product, {
                        featured: !product.featured,
                      })
                    }
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-sand-200 bg-sand-50 px-4 text-xs font-semibold text-ink hover:border-clay hover:text-clay disabled:opacity-50"
                  >
                    <Star className="h-3.5 w-3.5" />
                    <span>
                      {product.featured
                        ? isFr
                          ? "Retirer de la une"
                          : "إلغاء الإبراز"
                        : isFr
                          ? "Mettre en avant"
                          : "إبراز"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
