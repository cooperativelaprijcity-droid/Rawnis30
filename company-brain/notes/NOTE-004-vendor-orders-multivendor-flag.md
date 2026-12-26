# NOTE-004: الفرع القديم `feat/vendor-dashboard-ui` ووسم `isMultiVendor` في طلبات البائع

- **الحالة:** مُعالجة برمجياً (بقي فقط قرار حذف الفرع القديم `feat/vendor-dashboard-ui` عند الرغبة)
- **التصنيف:** مؤكد (`Fact`)
- **تاريخ الرصد:** 2026-12-26
- **المصدر:** مقارنة فروع `GitHub` مع `main`
- **الملفات المعنية:**
  - `src/modules/orders/vendor-orders.ts`
  - `src/app/api/vendor/orders/route.ts`
  - `src/components/VendorDashboard.tsx`
  - `tests/vendor-api-rules.test.ts`
  - الفرع البعيد `feat/vendor-dashboard-ui` (`commit c0d1cf4`)

## ما تم إنجازه
1. أُضيفت الدالة النقية `isOrderMultiVendor` في `src/modules/orders/vendor-orders.ts` لمطابقة قاعدة الخادم بدقة:
   - **للبائع (`VENDOR`):** يُقارن `_count.items` للطلب بعدد عناصر البائع المرئية (`totalOrderItems > visibleOrderItems`)، مما يطابق `hasOtherVendorItems` في `PATCH /api/vendor/orders/[id]/status` ولا يعطي تنبيهاً خاطئاً إذا كان نفس المالك يملك متجرين ضمن نفس الطلب.
   - **للإدارة (`ADMIN` / `SUPER_ADMIN`):** يُفحص تعدد `storeId` المرئية.
   - لا تُكشف أي أسماء متاجر أو منتجات أو بيانات تخص بائعين آخرين.
2. أُضيف عرض شارة **«طلب مشترك — يُدار من الإدارة»** في `src/components/VendorDashboard.tsx` مع إخفاء أزرار تغيير الحالة لغير الإداريين على الطلبات المشتركة.
3. أُضيفت اختبارات آلية في `tests/vendor-api-rules.test.ts`.

## ما يبقى اختيارياً لاحقاً
- حذف الفرع القديم `feat/vendor-dashboard-ui` (تم تعويض محتواه بالكامل عبر `PR #10` وهذا التحديث) بعد تأكيد المؤسس.
