# ADR-006: نقاط `API` الخاصة بلوحة البائع وربط واجهات `/vendor` و`/admin` و`/cart`

- **الحالة:** مقبول (Accepted)
- **التاريخ:** 2026-12-24
- **المقرر:** المؤسس (`cooperativelaprijcity-droid`)

## السياق
بعد دمج **PR #5** (المصادقة و`RBAC` ونقاط `API` الأساسية)، اختار المؤسس **الخطوة (ب)**: إكمال نقاط `API` الخاصة بلوحة البائع وربط نماذج الواجهة (`/vendor` و`/admin` و`/cart`) مباشرة بنقاط الخادم مع الحفاظ على وضع العرض التجريبي الآمن (`0` درهم) عند غياب `DATABASE_URL` أو `AUTH_SECRET`.

## القرار
1. **إكمال نقاط `API` الخاصة بالبائع (جميعها محمية بـ `RBAC` وفحص الملكية):**
   - `GET /api/vendor/products`: يُرجع منتجات متجر البائع فقط (`store.ownerId === session.userId`).
   - `POST /api/vendor/products`: يتطلب متجراً بحالة `APPROVED` للبائع، يحفظ السعر بصيغة `Decimal(10, 2)`، ويضع الحالة الافتراضية `PENDING_REVIEW` حتى تُراجع الإدارة المنتج قبل النشر العام.
   - `PATCH /api/vendor/products/[id]`: يمنع البائع من تعديل منتج لا يخص متجره، ويمنعه من النشر الذاتي (`PUBLISHED`).
   - `GET /api/vendor/orders`: يُرجع عناصر `OrderItem` الخاصة بمتجر البائع فقط (ولا يكشف عناصر متاجر أخرى).
   - `PATCH /api/vendor/orders/[id]/status`: يفرض انتقالات حالة منضبطة (`CONFIRMED → PREPARING → SHIPPED` للبائع عبر `src/modules/orders/status-transitions.ts`)، ويمنع البائع من تعديل طلب مشترك بين عدة متاجر (`409 MULTI_VENDOR_ORDER_REQUIRES_ADMIN` — تُديره الإدارة).
2. **ربط الواجهات الثلاث بمرونة آمنة:**
   - `/vendor` (`VendorApplicationForm.tsx`): يرسل `POST /api/vendor/apply`؛ عند `401` يطلب تسجيل الدخول مع رابط لـ `/login`؛ وعند `503` يعود تلقائياً للوضع التجريبي (`localStorage`).
   - `/admin` (`AdminDashboard.tsx`): يحاول جلب `GET /api/admin/stores` و`GET /api/admin/overview`؛ عند النجاح يعمل مباشرة على `PostgreSQL` ويحفظ القرارات عبر `PATCH /api/admin/stores/[id]` و`/approve`؛ وعند `401/403` أو `503` يعرض تنبيهاً واضحاً ويبقي المعاينة التجريبية متاحة.
   - `/cart` (`src/app/cart/page.tsx`): يضيف نموذج عنوان التوصيل وزر تأكيد `COD` عبر `POST /api/orders` مع الإبقاء على زر مسودة واتساب متاحاً دائماً.
   - إضافة أيقونة `/login` في `Header.tsx` لتسهيل الوصول من الهاتف وسطح المكتب.

## الخطوات التالية
- إنشاء قاعدة بيانات `PostgreSQL` مجانية (`Neon` أو `Supabase Free Tier`) وضبط `DATABASE_URL` و`AUTH_SECRET` في `.env.local` فقط، ثم تشغيل `npm run db:migrate` و`npm run db:seed`.
- بناء صفحة لوحة البائع التفاعلية (`/vendor/dashboard`) لاستهلاك نقاط `/api/vendor/products` و`/api/vendor/orders` بعد ربط قاعدة البيانات.
