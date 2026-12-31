"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  RefreshCw,
} from "lucide-react";
import { formatMad } from "@/lib/format";
import { getOrderStatusLabel, ORDER_STATUS_META } from "@/lib/status-labels";
import { useLocale } from "@/modules/i18n/locale-context";
import {
  canTransitionOrderStatus,
  type OrderStatusValue,
} from "@/modules/orders/status-transitions";

interface AdminOrderItem {
  id: string;
  orderNumber: string;
  status: OrderStatusValue;
  customerName: string;
  customerPhone: string;
  shippingCity: string;
  shippingAddr: string;
  customerNotes: string | null;
  subtotalMad: number;
  shippingMad: number;
  totalMad: number;
  isMultiVendor: boolean;
  storeCount: number;
  createdAt: string;
  items: Array<{
    id: string;
    storeName: string;
    productTitle: string;
    unitLabel: string;
    quantity: number;
    lineTotalMad: number;
  }>;
}

type OrderFilter = "ALL" | OrderStatusValue;

const ADMIN_ACTION_BUTTONS: Array<{
  status: OrderStatusValue;
  labelAr: string;
  labelFr: string;
  className: string;
}> = [
  {
    status: "CONFIRMED",
    labelAr: "تأكيد الطلب",
    labelFr: "Confirmer",
    className: "bg-ink text-sand-50 hover:bg-clay",
  },
  {
    status: "PREPARING",
    labelAr: "قيد التجهيز",
    labelFr: "En préparation",
    className: "bg-sky-700 text-white hover:bg-ink",
  },
  {
    status: "SHIPPED",
    labelAr: "تم الشحن",
    labelFr: "Expédiée",
    className: "bg-indigo-700 text-white hover:bg-ink",
  },
  {
    status: "DELIVERED",
    labelAr: "تم التسليم",
    labelFr: "Livrée",
    className: "bg-olive text-white hover:bg-ink",
  },
  {
    status: "CANCELLED",
    labelAr: "إلغاء (إرجاع المخزون)",
    labelFr: "Annuler (restaurer le stock)",
    className: "border border-red-200 bg-red-50 text-red-800 hover:bg-red-100",
  },
];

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

export function AdminOrdersPanel({
  dataSource,
  onAuditChanged,
}: {
  dataSource: "demo" | "api";
  onAuditChanged?: () => void;
}) {
  const { locale, meta: localeMeta } = useLocale();
  const isFr = locale === "fr";

  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<OrderFilter>("ALL");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadOrders = useCallback(async () => {
    if (dataSource !== "api") return;
    setLoading(true);
    try {
      const query = statusFilter === "ALL" ? "" : `?status=${statusFilter}`;
      const res = await fetch(`/api/admin/orders${query}`, {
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
              ? "Impossible de charger la liste des commandes."
              : "تعذر قراءة قائمة الطلبات."),
        });
        return;
      }
      const body = (await res.json()) as {
        data?: { orders?: AdminOrderItem[] };
      };
      setOrders(body.data?.orders ?? []);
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
      if (!cancelled) void loadOrders();
    });
    return () => {
      cancelled = true;
    };
  }, [loadOrders]);

  const handleTransition = async (
    order: AdminOrderItem,
    nextStatus: OrderStatusValue
  ) => {
    setBusyId(order.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/vendor/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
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
              ? "Impossible de mettre à jour le statut de la commande."
              : "تعذر تحديث حالة الطلب."),
        });
        return;
      }

      const nextLabel = getOrderStatusLabel(nextStatus, locale);
      setFeedback({
        type: "success",
        text: isFr
          ? `Commande ${order.orderNumber} mise à jour : « ${nextLabel} ».`
          : `تم تحديث الطلب ${order.orderNumber} إلى «${nextLabel}».`,
      });
      onAuditChanged?.();
      await loadOrders();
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
            La gestion des commandes (<span dir="ltr">COD</span>) et des commandes
            multi-boutiques nécessite la connexion à{" "}
            <span dir="ltr">PostgreSQL</span> et une session{" "}
            <span dir="ltr">ADMIN</span>.
          </>
        ) : (
          <>
            إدارة الطلبات (<span dir="ltr">COD</span>) والطلبات متعددة المتاجر تتطلب
            الاتصال بقاعدة البيانات الحية (<span dir="ltr">PostgreSQL</span>) وتسجيل
            الدخول بحساب <span dir="ltr">ADMIN</span>.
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
              { key: "ALL", label: isFr ? "Toutes" : "الكل" },
              {
                key: "PENDING_CONFIRMATION",
                label: getOrderStatusLabel("PENDING_CONFIRMATION", locale),
              },
              {
                key: "CONFIRMED",
                label: getOrderStatusLabel("CONFIRMED", locale),
              },
              {
                key: "PREPARING",
                label: getOrderStatusLabel("PREPARING", locale),
              },
              { key: "SHIPPED", label: getOrderStatusLabel("SHIPPED", locale) },
              {
                key: "DELIVERED",
                label: getOrderStatusLabel("DELIVERED", locale),
              },
              {
                key: "CANCELLED",
                label: getOrderStatusLabel("CANCELLED", locale),
              },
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
          onClick={() => void loadOrders()}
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
          {isFr ? "Chargement des commandes..." : "جاري تحميل الطلبات..."}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-8 text-center text-sm text-ink-muted">
          <ClipboardList className="mx-auto mb-2 h-6 w-6 text-ink-soft" />
          {isFr
            ? "Aucune commande pour ce filtre actuellement."
            : "لا توجد طلبات ضمن هذا الفلتر حالياً."}
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const busy = busyId === order.id;
            const allowedActions = ADMIN_ACTION_BUTTONS.filter((btn) =>
              canTransitionOrderStatus({
                role: "ADMIN",
                fromStatus: order.status,
                toStatus: btn.status,
              })
            );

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
                        <span className="rounded-full border border-clay/30 bg-clay/10 px-2.5 py-0.5 text-[11px] font-semibold text-clay">
                          {isFr
                            ? `Multi-boutiques (${order.storeCount})`
                            : `متعدد المتاجر (${order.storeCount})`}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      {order.customerName} ·{" "}
                      <span dir="ltr">{order.customerPhone}</span> ·{" "}
                      {order.shippingCity} ({order.shippingAddr})
                    </p>
                    <p className="text-[11px] text-ink-soft">
                      {formatDateShort(order.createdAt, localeMeta.intlLocale)}
                      {order.customerNotes
                        ? ` · ${isFr ? "Note :" : "ملاحظة:"} ${order.customerNotes}`
                        : ""}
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
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <span>
                        {item.productTitle} × {item.quantity} ({item.unitLabel}) —{" "}
                        <strong className="text-ink-muted">{item.storeName}</strong>
                      </span>
                      <span className="font-semibold text-ink">
                        {formatMad(item.lineTotalMad, locale)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand-100 pt-3">
                  <p className="text-xs text-ink-muted">
                    {isFr ? "Sous-total produits :" : "مجموع المنتجات:"}{" "}
                    <strong className="text-ink">
                      {formatMad(order.subtotalMad, locale)}
                    </strong>
                  </p>

                  {allowedActions.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {allowedActions.map((btn) => (
                        <button
                          key={btn.status}
                          type="button"
                          disabled={busy}
                          onClick={() => void handleTransition(order, btn.status)}
                          className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold transition-colors disabled:opacity-50 ${btn.className}`}
                        >
                          {isFr ? btn.labelFr : btn.labelAr}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
