"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, MessageCircle, ShieldAlert } from "lucide-react";
import { buildWhatsAppShareUrl, formatMad } from "@/lib/format";
import { getOrderStatusLabel, ORDER_STATUS_META } from "@/lib/status-labels";
import type { OrderStatusValue } from "@/modules/orders/status-transitions";
import { useLocale } from "@/modules/i18n/locale-context";

interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: OrderStatusValue;
  shippingCity: string;
  shippingAddr: string;
  subtotalMad: number;
  shippingMad: number;
  totalMad: number;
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

export function CustomerOrdersList() {
  const { locale, meta: localeMeta, t } = useLocale();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [state, setState] = useState<
    "loading" | "ready" | "unauthenticated" | "db_unavailable" | "error"
  >("loading");

  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        if (cancelled) return;

        if (res.status === 503) {
          setState("db_unavailable");
          return;
        }
        if (res.status === 401) {
          setState("unauthenticated");
          return;
        }
        if (!res.ok) {
          setState("error");
          return;
        }
        const body = (await res.json()) as {
          data?: { orders?: CustomerOrder[] };
        };
        setOrders(body.data?.orders ?? []);
        setState("ready");
      } catch {
        if (!cancelled) setState("error");
      }
    };

    void loadOrders();
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === "loading") {
    return (
      <div className="rounded-2xl border border-sand-200 bg-white p-8 text-center text-sm text-ink-muted">
        {t.orders.loading}
      </div>
    );
  }

  if (state === "db_unavailable") {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <p>
            {t.orders.dbUnavailablePrefix}
            <span dir="ltr">PostgreSQL</span>
            {t.orders.dbUnavailableMiddle}{" "}
            <Link href="/cart" className="font-semibold underline">
              {t.orders.cartLink}
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  if (state === "unauthenticated") {
    return (
      <div className="rounded-2xl border border-sand-200 bg-white p-8 text-center">
        <ClipboardList className="mx-auto h-10 w-10 text-clay" />
        <h2 className="mt-4 text-xl font-bold text-ink">
          {t.orders.loginRequiredTitle}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          {t.orders.loginRequiredBody}
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 hover:bg-clay"
        >
          {t.orders.loginButton}
        </Link>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {t.orders.errorText}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-300 bg-white p-10 text-center">
        <ClipboardList className="mx-auto h-8 w-8 text-ink-soft" />
        <p className="mt-3 text-sm font-medium text-ink">{t.orders.emptyText}</p>
        <Link
          href="/#catalog"
          className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 hover:bg-clay"
        >
          {t.orders.browseProducts}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const meta = ORDER_STATUS_META[order.status];
        const statusLabel = getOrderStatusLabel(order.status, locale);
        const subtotalLabel = formatMad(order.subtotalMad, locale);
        const shareText = t.orders.whatsappFollowText(
          order.orderNumber,
          statusLabel,
          subtotalLabel
        );
        return (
          <div
            key={order.id}
            className="rounded-2xl border border-sand-200 bg-white p-4 space-y-3 sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p dir="ltr" className="font-mono text-sm font-bold text-ink">
                  {order.orderNumber}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {formatDateShort(order.createdAt, localeMeta.intlLocale)} ·{" "}
                  {order.shippingCity} ({order.shippingAddr})
                </p>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
              >
                {statusLabel}
              </span>
            </div>

            <ul className="space-y-1.5 rounded-xl bg-sand-50 p-3 text-xs text-ink-muted">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <span>
                    {item.productTitle} × {item.quantity} ({item.unitLabel}) —{" "}
                    {item.storeName}
                  </span>
                  <span className="font-semibold text-ink">
                    {formatMad(item.lineTotalMad, locale)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand-100 pt-3">
              <p className="text-xs text-ink-muted">
                {t.orders.subtotalBeforeShipping}{" "}
                <strong className="text-ink">{subtotalLabel}</strong>
              </p>

              <a
                href={buildWhatsAppShareUrl(shareText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-olive/40 bg-olive-light px-3.5 text-xs font-semibold text-olive hover:bg-olive hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{t.orders.followWhatsApp}</span>
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}
