# 11 — تصميم واجهات البرمجة (`API Blueprint`)

## قواعد عامة
- جميع نقاط `API` تعود بصيغة `JSON`.
- التحقق من الصلاحيات (`RBAC`) يتم **في الخادم (Server)** وليس في الواجهة فقط.
- التحقق من صحة المدخلات (`Validation`) يتم قبل الكتابة في قاعدة البيانات.
- نستخدم أكواد الحالة القياسية (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`).

## نقاط الاتصال المخططة والمنفّذة للنسخة الأولى (MVP)

| المجال | الطريقة والمسار | الوظيفة | الصلاحية | الحالة |
|---|---|---|---|---|
| **المصادقة** | `POST /api/auth/register` | إنشاء حساب (`CUSTOMER` دائماً) مع تشفير `scrypt` | عام | منفّذ |
| | `POST /api/auth/login` | تسجيل الدخول وإصدار `HttpOnly` Cookie موقّعة | عام | منفّذ |
| | `POST /api/auth/logout` | تسجيل الخروج وحذف الجلسة | عام | منفّذ |
| | `GET /api/auth/me` | بيانات المستخدم المسجّل (بدون `passwordHash`) | مسجّل | منفّذ |
| **المتاجر والمنتجات** | `GET /api/products` | قائمة المنتجات مع بحث وتصفية حسب التصنيف/المدينة | عام (`Guest`) | منفّذ (مع Fallback للعرض) |
| | `GET /api/products/:slug` | تفاصيل منتج + بيانات المتجر والتعاونية | عام | منفّذ (مع Fallback للعرض) |
| | `GET /api/stores/:slug` | صفحة متجر أو تعاونية ومنتجاتها | عام | منفّذ (مع Fallback للعرض) |
| | `GET /api/categories` | قائمة التصنيفات | عام | منفّذ (مع Fallback للعرض) |
| **لوحة البائع** | `POST /api/vendor/apply` | طلب فتح متجر/تعاونية (مع `AuditLog` وتحقق `Zod`) | مسجّل | منفّذ |
| | `GET /api/vendor/stores` | متاجر وطلبات انضمام المستخدم المسجّل (أو الكل للإدارة) | مسجّل | منفّذ |
| | `GET /api/vendor/products` | منتجات البائع نفسه فقط | `Vendor` / `Admin` | منفّذ |
| | `POST /api/vendor/products` | إضافة منتج جديد (`PENDING_REVIEW`) | `Vendor` (معتمد) / `Admin` | منفّذ |
| | `PATCH /api/vendor/products/:id` | تعديل السعر أو المخزون أو الوصف | `Vendor` (مالك المنتج) / `Admin` | منفّذ |
| | `GET /api/vendor/media/presign` | فحص جاهزية التخزين السحابي (`Cloudflare R2`) وحدود الصور | `Vendor` / `Admin` | منفّذ |
| | `POST /api/vendor/media/presign` | توليد رابط رفع مباشر موقّع (`Presigned PUT`) إلى `R2` (`JPG/PNG/WebP` حتى `5MB` + `Rate Limit`) | `Vendor` (معتمد) / `Admin` | منفّذ (ينتظر مفاتيح البيئة) |
| | `GET /api/vendor/orders` | طلبات متجر البائع فقط (عزل تام بين المتاجر) | `Vendor` / `Admin` | منفّذ |
| | `PATCH /api/vendor/orders/:id/status` | تحديث حالة تحضير/شحن الطلب (طلب متجر واحد للبائع) | `Vendor` / `Admin` | منفّذ |
| **الطلبات** | `GET /api/orders` | قائمة طلبات المستخدم المسجّل (عزل صارم بـ `customerId`) | مسجّل | منفّذ |
| | `POST /api/orders` | إنشاء طلب جديد (`COD`) وحساب السعر من الخادم وخصم المخزون ذرياً (+ `Rate Limit`) | `Customer` أو `Guest` | منفّذ |
| | `GET /api/orders/:id` | متابعة حالة طلب محدد | صاحب الطلب أو `Admin` | منفّذ |
| **الإدارة** | `GET /api/admin/stores?status=PENDING` | المتاجر بانتظار المراجعة | `Admin` / `Super Admin` | منفّذ |
| | `PATCH /api/admin/stores/:id` | تحديث حالة المتجر أو قائمة التحقق أو الملاحظات | `Admin` / `Super Admin` | منفّذ |
| | `PATCH /api/admin/stores/:id/approve` | اعتماد أو رفض متجر (مع إلزامية قائمة التحقق قبل `APPROVED`) | `Admin` / `Super Admin` | منفّذ |
| | `GET /api/admin/products` | قائمة المنتجات للمراجعة والتصفية حسب الحالة | `Admin` / `Super Admin` | منفّذ |
| | `PATCH /api/admin/products/:id` | نشر أو إعادة مراجعة أو أرشفة أو إبراز منتج (مع `revalidatePath`) | `Admin` / `Super Admin` | منفّذ |
| | `GET /api/admin/orders` | قائمة جميع الطلبات مع تمييز الطلبات متعددة المتاجر | `Admin` / `Super Admin` | منفّذ |
| | `GET /api/admin/overview` | ملخص الإحصائيات والطلبات وآخر 20 عملية `AuditLog` | `Admin` / `Super Admin` | منفّذ |

> **سلوك الوضع التجريبي (`DATABASE_URL` غير مضبوط):** نقاط القراءة العامة تعود تلقائياً لبيانات العرض (`sample-data.ts`)، بينما تعيد نقاط الكتابة والمصادقة والإدارة رمز `503` واضحاً (`DATABASE_NOT_CONFIGURED` أو `AUTH_SECRET_NOT_CONFIGURED`).

## نقاط مؤجلة للمراحل القادمة
- `/api/payments/*` و`/api/webhooks/payment` (المرحلة 2).
- `/api/shipments/*` و`/api/webhooks/shipping` (المرحلة 2).
- `/api/services/*` و`/api/bookings/*` (المرحلة 3).
- `/api/notifications/*` (المرحلة 2).
