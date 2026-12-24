"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { buildWhatsAppShareUrl, formatMad } from "@/lib/format";
import { useCart } from "@/modules/cart/cart-context";

export default function CartPage() {
  const { items, totalMad, updateQuantity, removeItem, clearCart } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [customerCity, setCustomerCity] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const orderLines = items
    .map(
      (item) =>
        `• ${item.title} (${item.quantity} × ${formatMad(item.priceMad)}) = ${formatMad(item.priceMad * item.quantity)}`
    )
    .join("\n");

  const summaryMessage = [
    "طلب تجريبي جديد عبر Rawnis30 (الدفع عند الاستلام COD):",
    orderLines,
    `المجموع التقديري للمنتجات: ${formatMad(totalMad)} (لا يشمل التوصيل)`,
    customerName ? `الاسم: ${customerName}` : "",
    customerCity ? `المدينة: ${customerCity}` : "",
    customerPhone ? `الهاتف: ${customerPhone}` : "",
  ]
    .filter(Boolean)
    .join("\n");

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
        ملاحظة: في النسخة التجريبية الحالية لا يوجد دفع إلكتروني ولا إرسال فعلي
        لخادم قاعدة البيانات بعد. يمكنك تجربة تجهيز رسالة الطلب عبر واتساب.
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
          <h2 className="text-base font-bold text-ink">ملخص الطلب (COD)</h2>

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

          <div className="mt-4 space-y-3">
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="الاسم الكامل (اختياري للتجربة)"
              className="min-h-[44px] w-full rounded-xl border border-sand-200 bg-sand-50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:outline-none"
            />
            <input
              type="text"
              value={customerCity}
              onChange={(e) => setCustomerCity(e.target.value)}
              placeholder="المدينة (مثلاً: مراكش، الدار البيضاء)"
              className="min-h-[44px] w-full rounded-xl border border-sand-200 bg-sand-50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:outline-none"
            />
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="رقم الهاتف"
              className="min-h-[44px] w-full rounded-xl border border-sand-200 bg-sand-50 px-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:outline-none"
            />
          </div>

          <a
            href={buildWhatsAppShareUrl(summaryMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-olive px-5 text-sm font-semibold text-white transition-colors hover:bg-ink"
          >
            <MessageCircle className="h-4 w-4" />
            <span>تجهيز مسودة الطلب عبر واتساب</span>
          </a>
        </aside>
      </div>
    </div>
  );
}
