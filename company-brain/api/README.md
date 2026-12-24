# 11 — تصميم واجهات البرمجة (`API Blueprint`)

## قواعد عامة
- جميع نقاط `API` تعود بصيغة `JSON`.
- التحقق من الصلاحيات (`RBAC`) يتم **في الخادم (Server)** وليس في الواجهة فقط.
- التحقق من صحة المدخلات (`Validation`) يتم قبل الكتابة في قاعدة البيانات.
- نستخدم أكواد الحالة القياسية (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`).

## نقاط الاتصال المخططة للنسخة الأولى (MVP)

| المجال | الطريقة والمسار | الوظيفة | الصلاحية |
|---|---|---|---|
| **المتاجر والمنتجات** | `GET /api/products` | قائمة المنتجات مع بحث وتصفية حسب التصنيف/المدينة | عام (`Guest`) |
| | `GET /api/products/:slug` | تفاصيل منتج + بيانات المتجر والتعاونية | عام |
| | `GET /api/stores/:slug` | صفحة متجر أو تعاونية ومنتجاتها | عام |
| | `GET /api/categories` | قائمة التصنيفات | عام |
| **لوحة البائع** | `POST /api/vendor/apply` | طلب فتح متجر/تعاونية | مسجّل |
| | `GET /api/vendor/products` | منتجات البائع نفسه فقط | `Vendor` |
| | `POST /api/vendor/products` | إضافة منتج جديد | `Vendor` (معتمد) |
| | `PATCH /api/vendor/products/:id` | تعديل السعر أو المخزون أو الوصف | `Vendor` (مالك المنتج) |
| | `GET /api/vendor/orders` | طلبات متجر البائع فقط | `Vendor` |
| | `PATCH /api/vendor/orders/:id/status` | تحديث حالة تحضير الطلب | `Vendor` |
| **الطلبات** | `POST /api/orders` | إنشاء طلب جديد (`COD` في MVP) | `Customer` (أو Guest عند التفعيل) |
| | `GET /api/orders/:id` | متابعة حالة طلب محدد | صاحب الطلب أو `Admin` |
| **الإدارة** | `GET /api/admin/stores?status=PENDING` | المتاجر بانتظار المراجعة | `Admin` |
| | `PATCH /api/admin/stores/:id/approve` | اعتماد أو رفض متجر | `Admin` |
| | `GET /api/admin/overview` | ملخص الإحصائيات والطلبات | `Admin` |

## نقاط مؤجلة للمراحل القادمة
- `/api/payments/*` و`/api/webhooks/payment` (المرحلة 2).
- `/api/shipments/*` و`/api/webhooks/shipping` (المرحلة 2).
- `/api/services/*` و`/api/bookings/*` (المرحلة 3).
- `/api/notifications/*` (المرحلة 2).
