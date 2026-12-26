"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { buildWhatsAppShareUrl, formatMad } from "@/lib/format";
import { useCart } from "@/modules/cart/cart-context";

interface CreatedOrderSummary {
  id: string;
  orderNumber: string;
  subtotalMad: number;
  shippingCity: string;
  whatsappText: string;
}

export default function CartPage() {
  const { items, totalMad, updateQuantity, removeItem, clearCart } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [customerCity, setCustomerCity] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddr, setShippingAddr] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] =
    useState<CreatedOrderSummary | null>(null);

  const orderLines = items
    .map(
      (item) =>
        `• ${item.title} (${item.quantity} × ${formatMad(item.priceMad)}) = ${formatMad(item.priceMad * item.quantity)}`
    )
    .join("\n");

  const summaryMessage = [
    "طلب جديد عبر Rawnis30 (الدفع عند الاستلام COD):",
    orderLines,
    `المجموع التقديري للمنتجات: ${formatMad(totalMad)} (لا يشمل التوصيل)`,
    customerName ? `الاسم: ${customerName}` : "",
    customerCity ? `المدينة: ${customerCity}` : "",
    shippingAddr ? `العنوان: ${shippingAddr}` : "",
    customerPhone ? `الهاتف: ${customerPhone}` : "",
    customerNotes ? `ملاحظات: ${customerNotes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const handlePlaceOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setDemoNotice(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          shippingCity: customerCity,
          shippingAddr,
          customerNotes,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const body = (await response.json().catch(() => ({}))) as {
        data?: {
          order?: {
            id: string;
            orderNumber: string;
            subtotalMad: number;
            shippingCity: string;
          };
        };
        error?: {
          code?: string;
          message?: string;
          details?: Record<string, string[]>;
        };
      };

      if (response.ok && body.data?.order) {
        const order = body.data.order;
        const whatsappText = [
          `تم تسجيل طلبي على Rawnis30 (COD) — رقم الطلب: ${order.orderNumber}`,
          orderLines,
          `مجموع المنتجات المؤكد: ${formatMad(order.subtotalMad)} (قبل التوصيل)`,
          `المدينة: ${order.shippingCity}`,
          `الهاتف: ${customerPhone}`,
        ].join("\n");

        setConfirmedOrder({
          id: order.id,
          orderNumber: order.orderNumber,
          subtotalMad: order.subtotalMad,
          shippingCity: order.shippingCity,
          whatsappText,
        });
        clearCart();
        return;
      }

      if (response.status === 503) {
        setDemoNotice(
          "قاعدة البيانات PostgreSQL غير مربوطة بعد (وضع العرض التجريبي). يمكنك حالياً إرسال مسودة الطلب عبر واتساب أدناه."
        );
        return;
      }

      const firstDetail = body.error?.details
        ? Object.values(body.error.details).flat()[0]
        : undefined;
      setErrorMessage(
        firstDetail ??
          body.error?.message ??
          "تعذر تسجيل الطلب. المرجو التحقق من البيانات والمحاولة مجدداً."
      );
    } catch {
      setDemoNotice(
        "تعذر الاتصال بالخادم حالياً. يمكنك استخدام زر مسودة الطلب عبر واتساب."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-olive/30 bg-white p-6 text-center shadow-soft sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-olive-light text-olive">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-ink">
            تم تسجيل طلبك بنجاح
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            الدفع عند الاستلام (<span dir="ltr">COD</span>) — سيتواصل معك فريق
            Rawnis30 لتأكيد التوصيل ومصاريف الشحن إلى{" "}
            <strong className="text-ink">{confirmedOrder.shippingCity}</strong>.
          </p>

          <div className="mt-5 rounded-2xl border border-sand-200 bg-sand-50 p-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">رقم الطلب</span>
              <span
                dir="ltr"
                className="rounded-lg border border-sand-200 bg-white px-2.5 py-1 font-mono text-xs font-bold text-ink"
              >
                {confirmedOrder.orderNumber}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-ink-muted">مجموع المنتجات</span>
              <span className="font-bold text-ink">
                {formatMad(confirmedOrder.subtotalMad)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a
              href={buildWhatsAppShareUrl(confirmedOrder.whatsappText)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-olive px-6 text-sm font-semibold text-white hover:bg-ink"
            >
              <MessageCircle className="h-4 w-4" />
              <span>مشاركة رقم الطلب عبر واتساب</span>
            </a>
            <Link
              href="/#catalog"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-sand-300 bg-white px-6 text-sm font-semibold text-ink hover:bg-sand-100"
            >
              <span>العودة إلى المنتجات</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sand-100 text-ink-soft">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-ink">سلة المشتريات فارغة</h1>
        <p className="mt-2 text-sm text-ink-muted">
          اختر أحد منتجات التعاونيات والصناعة التقليدية لتجربة مسار الطلب.
        </p>
        <Link
          href="/#catalog"
          className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 hover:bg-clay"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة إلى المنتجات</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">سلة المشتريات</h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-medium text-ink-soft underline-offset-4 hover:text-clay hover:underline"
        >
          تفريغ السلة
        </button>
      </div>

      <p className="mt-2 text-xs text-ink-soft">
        يتم التحقق من الأسعار والمخزون في الخادم (<span dir="ltr">POST /api/orders</span>)
        عند ربط قاعدة البيانات. في وضع العرض التجريبي يمكنك أيضاً تجهيز مسودة
        الطلب عبر واتساب.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* قائمة العناصر */}
        <ul className="space-y-4 lg:col-span-7">
          {items.map((item) => (
            <li
              key={item.productId}
              className="flex gap-4 rounded-2xl border border-sand-200 bg-white p-3.5 sm:p-4"
            >
              <Link
                href={`/products/${item.slug}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-sand-100"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="block truncate text-sm font-bold text-ink hover:text-clay"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-ink-soft">
                      {item.unitLabel} · {item.storeName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    aria-label={`حذف ${item.title}`}
                    className="rounded-full p-1.5 text-ink-soft hover:bg-sand-100 hover:text-clay"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-full border border-sand-200 bg-sand-50">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      aria-label="إنقاص الكمية"
                      className="flex h-9 w-9 items-center justify-center text-ink hover:text-clay"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[24px] text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      aria-label="زيادة الكمية"
                      className="flex h-9 w-9 items-center justify-center text-ink hover:text-clay"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-sm font-bold text-ink">
                    {formatMad(item.priceMad * item.quantity)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* ملخص الطلب */}
        <aside className="rounded-2xl border border-sand-200 bg-white p-5 lg:col-span-5 lg:self-start">
          <h2 className="text-base font-bold text-ink">
            ملخص الطلب (<span dir="ltr">COD</span>)
          </h2>

          <div className="mt-4 space-y-2 border-y border-sand-100 py-4 text-sm">
            <div className="flex items-center justify-between text-ink-muted">
              <span>مجموع المنتجات</span>
              <span className="font-semibold text-ink">{formatMad(totalMad)}</span>
            </div>
            <div className="flex items-center justify-between text-ink-muted">
              <span>رسوم الشحن</span>
              <span className="text-xs text-ink-soft">تُؤكد حسب المدينة</span>
            </div>
          </div>

          <form onSubmit={handlePlaceOrder} className="mt-4 space-y-3">
            <input
              type="text"
              required
              minLength={2}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="الاسم الكامل *"
              className="min-h-[44px] w-full rounded-xl border border-sand-200 bg-sand-50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:outline-none"
            />
            <input
              type="tel"
              required
              dir="ltr"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="06 00 00 00 00 *"
              className="min-h-[44px] w-full rounded-xl border border-sand-200 bg-sand-50 px-3.5 text-end text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:outline-none"
            />
            <input
              type="text"
              required
              minLength={2}
              value={customerCity}
              onChange={(e) => setCustomerCity(e.target.value)}
              placeholder="المدينة (مثلاً: مراكش، الدار البيضاء) *"
              className="min-h-[44px] w-full rounded-xl border border-sand-200 bg-sand-50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:outline-none"
            />
            <input
              type="text"
              required
              minLength={5}
              value={shippingAddr}
              onChange={(e) => setShippingAddr(e.target.value)}
              placeholder="عنوان التوصيل (الحي / الشارع) *"
              className="min-h-[44px] w-full rounded-xl border border-sand-200 bg-sand-50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:outline-none"
            />
            <textarea
              rows={2}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="ملاحظات إضافية للتوصيل (اختياري)"
              className="w-full rounded-xl border border-sand-200 bg-sand-50 p-3 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:outline-none"
            />

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {demoNotice && (
              <div
                role="status"
                className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900"
              >
                {demoNotice}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-sand-50 transition-colors hover:bg-clay disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "جاري تسجيل الطلب..."
                : "تأكيد الطلب (الدفع عند الاستلام)"}
            </button>
          </form>

          <a
            href={buildWhatsAppShareUrl(summaryMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-olive/40 bg-olive-light px-5 text-sm font-semibold text-olive transition-colors hover:bg-olive hover:text-white"
          >
            <MessageCircle className="h-4 w-4" />
            <span>تجهيز مسودة الطلب عبر واتساب</span>
          </a>
        </aside>
      </div>
    </div>
  );
}
