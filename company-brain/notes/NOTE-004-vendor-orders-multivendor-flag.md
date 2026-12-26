# NOTE-004: الفرع القديم `feat/vendor-dashboard-ui` ووسم `isMultiVendor` في طلبات البائع

- **الحالة:** مفتوحة (تحسين تجربة استخدام صغير + تنظيف فرع قديم)
- **التصنيف:** مؤكد (`Fact`)
- **تاريخ الرصد:** 2026-12-26
- **المصدر:** مقارنة فروع `GitHub` مع `main`
- **الملفات المعنية:**
  - `src/app/api/vendor/orders/route.ts`
  - `src/app/api/vendor/orders/[id]/status/route.ts`
  - `src/components/VendorDashboard.tsx`
  - الفرع البعيد `feat/vendor-dashboard-ui` (`commit c0d1cf4`)

## الوصف
1. **الفرع البعيد `feat/vendor-dashboard-ui`** متقدم بـ `commit` واحد قديم (`c0d1cf4`) لم يُدمج مباشرة لأن معظمه تم استبداله ودمجه فعلياً عبر **PR #10** (`/vendor/dashboard` و`GET /api/vendor/stores` وحقل `description` في منتجات البائع).
2. **التفصيل الوحيد غير المنقول إلى `main`:**
   - في `GET /api/vendor/orders` على `main` لا يعود وسم `isMultiVendor` مع كل طلب.
   - من ناحية **الأمان والصلاحيات**: الخادم آمن تماماً؛ نقطة `PATCH /api/vendor/orders/[id]/status` تمنع البائع من تعديل طلب مشترك مع متاجر أخرى وتعيد `409` بالرمز `MULTI_VENDOR_ORDER_REQUIRES_ADMIN`.
   - من ناحية **تجربة المستخدم**: البائع لا يرى تنبيهاً مسبقاً بأن الطلب مشترك إلا بعد الضغط على زر تحديث الحالة.

## الخطوة المقترحة
1. في `PR` صغير مستقل: إضافة حساب `isMultiVendor` بأمان في `src/app/api/vendor/orders/route.ts` (دون كشف أي منتج أو اسم متجر آخر) وعرض شارة «طلب مشترك — يُدار من الإدارة» في `src/components/VendorDashboard.tsx`.
2. إضافة اختبار آلي للتحقق من عدم كشف بيانات المتاجر الأخرى عند وسم `isMultiVendor`.
3. بعد موافقة المؤسس، حذف الفرع القديم `feat/vendor-dashboard-ui` (وباقي الفروع المدموجة إن رغب في تنظيف القائمة).
