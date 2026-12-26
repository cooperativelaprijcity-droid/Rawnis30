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

## الحالة الفعلية والأوامر الجاهزة (إعداد Supabase + Prisma الصحيح)
- **تم إنشاء:**
  - [`prisma/schema.prisma`](../../prisma/schema.prisma) (يضم `DATABASE_URL` و`DIRECT_URL` + 12 جدولاً لـ MVP).
  - [`prisma/migrations/20261226000000_init/migration.sql`](../../prisma/migrations/20261226000000_init/migration.sql) (ترحيل أولي موثّق لجميع الجداول والقيود والفهارس).
  - [`prisma/migrations/20261226000001_enable_rls/migration.sql`](../../prisma/migrations/20261226000001_enable_rls/migration.sql) (تفعيل `Row Level Security` على جميع جداول `public` لمنع تسريب البيانات عبر واجهة `PostgREST` العامة في Supabase).
  - [`prisma/migrations/migration_lock.toml`](../../prisma/migrations/migration_lock.toml).
  - [`prisma/seed.ts`](../../prisma/seed.ts) (بيانات عرض تجريبية موسومة بـ `isDemo: true`).
  - [`prisma/bootstrap-admin.ts`](../../prisma/bootstrap-admin.ts) (إنشاء أول حساب `SUPER_ADMIN` عبر متغيرات البيئة فقط).
  - [`src/lib/prisma.ts`](../../src/lib/prisma.ts).
- **الدقة المالية:** جميع المبالغ تُخزّن بصيغة `Decimal(10, 2)` وليس `Float`.

### قائمة التحقق الكاملة لربط `Supabase Free Tier` بشكل صحيح
1. انسخ `.env.example` إلى `.env.local` *(لا ترفع `.env.local` إلى Git أبداً)* واضبط:
   - `DATABASE_URL` = رابط **Transaction-mode pooler** (منفذ `6543` مع `?pgbouncer=true`).
   - `DIRECT_URL` = رابط **Session-mode pooler** (منفذ `5432` — يدعم `IPv4`).
   - `AUTH_SECRET` = مفتاح عشوائي قوي (32 حرفاً على الأقل عبر `openssl rand -base64 32`).
2. تحقق من المخطط وولّد العميل:
   ```bash
   npm run db:validate
   npm run db:generate
   ```
3. طبّق الترحيلات الموثّقة (تشمل الجداول الـ 12 + تفعيل `RLS`):
   ```bash
   npm run db:deploy
   ```
   *(ملاحظة: في بيئة التطوير المحلية على قاعدة جديدة يمكنك استخدام `npm run db:migrate`).*
4. املأ بيانات العرض التجريبية (`isDemo: true`):
   ```bash
   npm run db:seed
   ```
5. أنشئ أول حساب مدير عام (`SUPER_ADMIN`) لتسجيل الدخول إلى `/admin` (مرر القيم مؤقتاً ثم لا تترك كلمة المرور في الملفات):
   ```bash
   ADMIN_NAME="Rawnis30 Founder" ADMIN_EMAIL="YOUR_EMAIL" ADMIN_PASSWORD="STRONG_PASSWORD" npm run db:bootstrap-admin
   ```
6. لتصفح الجداول بصرياً: `npm run db:studio` أو **Table Editor** داخل Supabase.
7. **تحقق أمان إضافي في Supabase:** تأكد داخل `Table Editor` أو `Database → Tables` أن جميع الجداول الـ 12 يظهر بجانبها وسم **`RLS Enabled`** (وكذلك `_prisma_migrations` إن رغبت بحمايته: `ALTER TABLE "public"."_prisma_migrations" ENABLE ROW LEVEL SECURITY;`).
