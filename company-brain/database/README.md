# 10 — تصميم قاعدة البيانات (`PostgreSQL + Prisma`)

## مبدأ التصميم
نبدأ فقط بالجداول الضرورية لتشغيل `MVP` دون تعقيد، مع تصميم يسمح بإضافة جداول الخدمات والسياحة والتسويق لاحقاً بدون إعادة بناء.

## جداول النسخة الأولى (MVP Tables)

| الجدول | الوظيفة الأساسية | أهم العلاقات |
|---|---|---|
| `User` | بيانات الحساب (الاسم، البريد/الهاتف، اللغة، الدور `role`) | يملك `Store` (إذا كان بائعاً)، `Order[]`، `Cart`، `Review[]` |
| `Store` | المتجر/التعاونية/الحرفي (النوع، المدينة، القصة، حالة الموافقة `PENDING/APPROVED`) | يتبع `User`، يملك `Product[]` |
| `Category` | تصنيفات المنتجات (عربي/فرنسي، `slug`, `parentId`) | يضم `Product[]` |
| `Product` | المنتج (الاسم، الوصف، السعر، المخزون `stock`, الحالة، المصدر) | يتبع `Store` و`Category`، يملك `ProductImage[]` |
| `ProductImage` | روابط صور المنتج وترتيبها | يتبع `Product` |
| `Cart` / `CartItem` | سلة العميل وعناصرها قبل تأكيد الطلب | يتبع `User` (أو جلسة) و`Product` |
| `Order` | الطلب الرئيسي (رقم الطلب، بيانات العميل والشحن، الإجمالي، حالة الطلب، طريقة الدفع `COD`) | يضم `OrderItem[]` |
| `OrderItem` | كل منتج داخل الطلب مع **السعر وقت الشراء** ومرجع `storeId` | يتبع `Order` و`Product` و`Store` |
| `Commission` | تسجيل نسبة ومبلغ العمولة لكل عنصر/طلب (يدوياً أو محسوباً عند الإتمام) | يتبع `OrderItem` |
| `Review` | تقييم ومراجعة العميل للمنتج | يتبع `User` و`Product` |
| `AuditLog` | سجل العمليات الإدارية المهمة (موافقة بائع، تغيير حالة طلب) | يتبع `User` (المدير) |

> **لماذا نحفظ السعر داخل `OrderItem`؟** لأن البائع قد يغيّر سعر المنتج لاحقاً، لكن الطلب القديم يجب أن يحتفظ بسعره الحقيقي وقت الشراء.

## جداول مؤجلة للمراحل القادمة
- **المرحلة 2:** `Payment`, `Shipment`, `VendorPayout`, `Favorite`, `Notification`, `Affiliate`, `Referral`, `MarketingCampaign`, `Language`, `Currency`.
- **المرحلة 3:** `Service`, `ServiceRequest`, `Booking`, `TourismExperience`, `City`, `Location`.

## إدارة تغييرات قاعدة البيانات (`Migrations`)
- كل تعديل في المخطط يتم عبر [`prisma/schema.prisma`](../../prisma/schema.prisma) ثم `Prisma Migrate` ومراجعته في `Pull Request`.
- لا تعدّل جداول الإنتاج يدوياً دون نسخة احتياطية (`Backup`).

## الحالة الفعلية والأوامر الجاهزة (الخطوة أ)
- **تم إنشاء:** [`prisma/schema.prisma`](../../prisma/schema.prisma) و[`prisma/seed.ts`](../../prisma/seed.ts) و[`src/lib/prisma.ts`](../../src/lib/prisma.ts).
- **تم تحديث:** [`src/modules/catalog/queries.ts`](../../src/modules/catalog/queries.ts) للقراءة من `PostgreSQL` عند ضبط `DATABASE_URL` والعودة التلقائية لـ `sample-data.ts` عند غيابه.
- **الدقة المالية:** جميع المبالغ تُخزّن بصيغة `Decimal(10, 2)` وليس `Float`.

### أوامر التشغيل عند ربط قاعدة بيانات مجانية (`Neon` أو `Supabase` أو `Docker`)
1. انسخ `.env.example` إلى `.env.local` وضع رابط `DATABASE_URL` (لا ترفع `.env.local` إلى Git أبداً).
2. تحقق من المخطط وولّد العميل:
   ```bash
   npm run db:validate
   npm run db:generate
   ```
3. طبّق الترحيلات واملأ البيانات التجريبية:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. لتصفح الجداول بصرياً: `npm run db:studio`.
