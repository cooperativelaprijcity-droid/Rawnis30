# ADR-013: تجهيز وحدة رفع الصور السحابي (`Cloudflare R2`) بدون تبعيات خارجية مدفوعة

- **الحالة:** مقبول (Accepted)
- **التاريخ:** 2026-12-31
- **المقرر:** استكمال الخطوة 3 من المرحلة 1 وفق `company-brain/roadmap/README.md`

## السياق
تطلّبت المرحلة 1 (`MVP`) تجهيز بنية رفع صور المنتجات السحابي عبر **`Cloudflare R2` (خطة مجانية `Free Tier`)** دون:
- إضافة تبعيات خارجية ثقيلة أو مدفوعة (`@aws-sdk/*`).
- حفظ أي مفاتيح أو أسرار داخل مستودع `Git`.
- تفعيل أي خدمة مدفوعة أو ربط بطاقة بنكية قبل موافقة المؤسس.

## القرار
1. **وحدة `src/modules/media/` بدون تبعيات خارجية (`Zero Dependencies`):**
   - `r2-config.ts`: قراءة والتحقق من المتغيرات الخمسة (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `NEXT_PUBLIC_MEDIA_BASE_URL`) مع اشتراط `HTTPS` للرابط العام في الإنتاج، وإرجاع حالة `configured: false` وقائمة المتغيرات الناقصة/غير الصالحة بأمان عند عدم ضبطها.
   - `upload-rules.ts`:
     - السماح فقط بصيغ `image/jpeg`، `image/png`، `image/webp` بحد أقصى **`5 MB`**.
     - منع `image/svg+xml` لتفادي ثغرات `Stored XSS`.
     - تنظيف معرّف المتجر (`sanitizePathSegment`) لمنع `Path Traversal` وتوليد مسار فريد على الخادم فقط: `products/<storeId>/<YYYY>/<MM>/<timestamp>-<random>.<ext>`.
     - توليد رابط رفع مباشر موقّع (**`AWS4-HMAC-SHA256` Presigned PUT URL**) باستعمال وحدة `node:crypto` القياسية فقط (منطقة `auto` وخدمة `s3` وصلاحية افتراضية `5` دقائق).
2. **نقطة `API` محمية (`src/app/api/vendor/media/presign/route.ts`):**
   - `GET`: تعيد حالة الجاهزية والحدود المسموحة (محمية بدور `VENDOR` / `ADMIN` / `SUPER_ADMIN`).
   - `POST`: محمية بـ `RBAC`، `Rate Limit` (`20` طلباً/دقيقة لكل مستخدم)، تحقق `Zod` (`presignProductImageSchema`)، ملكية المتجر، وموافقة المتجر (`APPROVED` لغير الإدارة). تعيد `503 MEDIA_STORAGE_NOT_CONFIGURED` إذا لم تُضبط مفاتيح `R2` بعد.
3. **ربط واجهة لوحة البائع (`src/components/VendorDashboard.tsx`):**
   - زر رفع صورة من الهاتف مع تحقق مسبق في المتصفح ورفع مباشر (`PUT`) إلى `R2` ومعاينة مصغرة وزر إزالة.
   - إظهار رسالة واضحة وصادقة عند عدم تفعيل `R2` بعد، مع إبقاء لصق رابط `https://` اختيارياً.
4. **توثيق خطوات التفعيل الخارجي في [`NOTE-008`](../notes/NOTE-008-cloudflare-r2-live-setup.md):** دون تفعيل أي خدمة مدفوعة.

## البدائل التي تم استبعادها ولماذا؟
- **تثبيت `@aws-sdk/client-s3` و`@aws-sdk/s3-request-presigner`:** حجم حزم أكبر وتبعيات إضافية كثيرة قد تُدخل ثغرات `npm audit`، بينما توقيع `AWS4-HMAC-SHA256` لـ `PUT` لا يحتاج سوى بضعة أسطر من `node:crypto`.
- **تمرير الصور عبر جسم طلب `Next.js API` (Server Proxy):** يستهلك حدود الذاكرة والـ bandwidth في `Serverless` (الخطط المجانية)، بينما الرفع المباشر بـ `Presigned PUT` يرسل الصورة من الهاتف مباشرة إلى `R2`.
- **تخزين الصور داخل قاعدة البيانات `PostgreSQL` (Base64):** يبطئ الاستعلامات ويستهلك مساحة `Supabase` المجانية بسرعة.

## نتائج التحقق الفعلية
- `npm audit`: **`0 vulnerabilities`** (لم تُضف أي حزمة جديدة).
- `npm run db:validate` و`npm run db:generate`: **نجاح**.
- `npm run lint` (`eslint .`): **نجاح** (`0` أخطاء، `4` تحذيرات `<img>` موجودة مسبقاً).
- `npm run typecheck`: **نجاح**.
- `npm test`: **`37 / 37`** اختباراً ناجحاً (`13` مجموعة، منها `8` اختبارات جديدة في `tests/media-r2.test.ts`).
- `npm run build` (`Turbopack`): **نجاح** (`30 / 30` صفحة + مسار `/api/vendor/media/presign`).

## الآثار والخطوات التالية
- اكتمال الجاهزية البرمجية لرفع الصور السحابي (`Cloudflare R2`) ضمن المرحلة 1.
- يتبقى من خارج الكود (قرار/مفاتيح المؤسس): ربط **`Supabase` الحي (`NOTE-006`)**، وتفعيل **`Cloudflare R2` (`NOTE-008`)** عند الرغبة، ثم المراجعة القانونية (`NOTE-005`) وإدخال أول منتجات حقيقية.
