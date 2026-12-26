# ADR-008: تحصين الجلسات، إعادة المخزون عند الإلغاء، مراجعة تعديل المنتجات المنشورة، وتحديث الصفحات (`ISR`)

- **الحالة:** مقبول (Accepted)
- **التاريخ:** 2026-12-26
- **المقرر:** مراجعة تقنية بتكليف من المؤسس (`cooperativelaprijcity-droid`)

## السياق
بعد مراجعة شاملة للكود بعد دمج **PR #8**، تبيّن وجود 4 ثغرات تشغيلية وأمنية منخفضة التكلفة ويجب إغلاقها قبل ربط **Supabase** الحي أو بناء لوحة البائع (`/vendor/dashboard`):
1. `requireSession` و`requireRole` كانا يثقان بالدور (`role`) داخل `Cookie` الموقّعة لمدة 7 أيام دون إعادة التحقق من `User.isActive` أو `User.role` في `PostgreSQL` (مما يعطّل الترقية الفورية إلى `VENDOR` ويؤخر أثر تعطيل الحسابات).
2. إلغاء الطلب (`CANCELLED`) في `PATCH /api/vendor/orders/[id]/status` لم يكن يعيد الكميات المحجوزة إلى `Product.stock`، ولا يتحقق شرطياً من الحالة لتفادي تكرار العملية عند التزامن.
3. تعديل البائع لعنوان أو وصف أو سعر منتج منشور (`PUBLISHED`) كان يبقيه منشوراً مباشرة دون إعادة مراجعة (`PENDING_REVIEW`).
4. الصفحات العامة (`/`, `/products/[slug]`, `/stores/[slug]`) كانت تُبنى كصفحات ثابتة دون `revalidate`، بينما كانت أكواد الخطأ `INSUFFICIENT_STOCK` و`MULTI_VENDOR_ORDER_REQUIRES_ADMIN` تُستبدل بـ `CONFLICT`.

## القرار
1. **التحقق الحي من المستخدم (`src/lib/api-response.ts`):** تحويل `requireSession` و`requireRole` إلى دوال غير متزامنة (`async`) تقرأ `id, name, email, role, isActive` مباشرة من `PostgreSQL` في كل طلب محمي، وكذلك التحقق من `isActive` قبل ربط `customerId` في `POST /api/orders`.
2. **إعادة المخزون ذرياً عند الإلغاء (`src/app/api/vendor/orders/[id]/status/route.ts`):** استخدام تحديث مشروط بالحالة الحالية (`updateMany` مع `status: order.status`) داخل `$transaction`، ثم زيادة `Product.stock` لكل عنصر عند الانتقال إلى `CANCELLED`، مع توثيق العملية في `AuditLog`.
3. **إعادة مراجعة تعديلات المحتوى/السعر (`src/modules/catalog/product-review.ts`):** السماح للبائع بتحديث المخزون (`stock`) على المنتج المنشور دون إخفائه، لكن أي تعديل من طرف `VENDOR` على العنوان أو الوصف أو المصدر أو السعر أو الوحدة لمنتج `PUBLISHED` يعيده تلقائياً إلى `PENDING_REVIEW`.
4. **تحديث دوري للصفحات العامة (`ISR`) وأكواد خطأ دقيقة:** إضافة `export const revalidate = 60;` على `/`, `/products/[slug]`, `/stores/[slug]`، وإضافة `export const dynamic = "force-dynamic";` على `/api/admin/overview` و`/api/admin/stores`، وتمرير الأكواد الصريحة `INSUFFICIENT_STOCK` و`MULTI_VENDOR_ORDER_REQUIRES_ADMIN` و`ORDER_STATUS_CONFLICT` عبر `jsonConflict(message, code)`.
5. **مزامنة التوثيق:** تحديث `README.md` وتصحيح عدد الجداول في `ADR-004` (`12` بدل `11`).

## البدائل التي تم استبعادها
- **إبقاء فحص الجلسة بدون DB لتوفير استعلام واحد:** غير آمن عند تعطيل حسابات `ADMIN`/`VENDOR` ويكسر تجربة الترقية الفورية للبائع.
- **إعادة المنتج للمراجعة حتى عند تحديث المخزون فقط:** يبطئ عمل التعاونية من الهاتف دون فائدة أمنية.
- **تحويل الصفحات العامة كلها إلى `force-dynamic` الآن:** يزيد الضغط على قاعدة البيانات المجانية؛ `revalidate = 60` يوازن بين الحداثة والأداء بتكلفة `0` درهم.

## الخطوات التالية
- ربط `Supabase` عبر متغيرات البيئة الآمنة خارج Git وتشغيل `npm run db:deploy` ثم `db:seed` ثم `db:bootstrap-admin`.
- إضافة `Rate Limiting` قبل الإطلاق العام على `/api/auth/*` و`/api/orders`.
- بناء واجهة لوحة البائع (`/vendor/dashboard`) فوق النقاط المحصّنة.
