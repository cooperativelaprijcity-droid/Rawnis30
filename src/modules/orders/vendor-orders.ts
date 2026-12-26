/**
 * تحديد ما إذا كان الطلب يحتوي منتجات من بائع آخر (للـ VENDOR)
 * أو من أكثر من متجر (للـ ADMIN)، دون كشف أي بيانات عن المتاجر الأخرى.
 * - بالنسبة للـ VENDOR: يُقارن إجمالي عناصر الطلب بعدد عناصره المرئية (المملوكة له).
 *   هذا يطابق تماماً قاعدة `hasOtherVendorItems` في `PATCH /api/vendor/orders/[id]/status`.
 * - بالنسبة للـ ADMIN: جميع عناصر الطلب مرئية، فيُفحص تعدد `storeId`.
 */
export function isOrderMultiVendor(params: {
  isAdmin: boolean;
  totalOrderItems: number;
  visibleOrderItems: number;
  visibleStoreIds: Iterable<string>;
}): boolean {
  if (params.isAdmin) {
    return new Set(params.visibleStoreIds).size > 1;
  }
  return params.totalOrderItems > params.visibleOrderItems;
}
