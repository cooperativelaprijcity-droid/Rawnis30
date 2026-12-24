# ADR-004: تصميم مخطط `PostgreSQL + Prisma` مع وضع احتياطي للعرض التجريبي

- **الحالة:** مقبول (Accepted)
- **التاريخ:** 2026-12-24
- **المقرر:** المؤسس (`cooperativelaprijcity-droid`)

## السياق
بعد دمج **PR #3** (نموذج انضمام البائع ولوحة `/admin` التجريبية وقائمة التحقق الميدانية)، حان وقت تنفيذ **الخطوة (أ)**: تصميم قاعدة البيانات الفعلية (`prisma/schema.prisma`) لربط `PostgreSQL` وتجهيز استبدال البيانات التجريبية دون كسر تجربة العرض أو فرض أي تكلفة (`0` درهم).

## القرار
1. **إصدار مستقر وبسيط:** اعتماد `prisma@^5.22.0` و`@prisma/client@^5.22.0` مع `tsx` لتشغيل سكريبت التعبئة (`prisma/seed.ts`).
2. **جداول MVP الـ 11 فقط (`prisma/schema.prisma`):**
   - `User`, `Store`, `Category`, `Product`, `ProductImage`, `Cart`, `CartItem`, `Order`, `OrderItem`, `Commission`, `Review`, `AuditLog`.
   - دمج حقول طلب انضمام البائع وقائمة التحقق الميدانية داخل `Store` لتفادي تكرار الجداول بين `/vendor` و`/admin`.
3. **الدقة المالية والتاريخية:**
   - جميع المبالغ (`priceMad`, `subtotalMad`, `shippingMad`, `totalMad`, `unitPriceMad`, `lineTotalMad`, `amountMad`) تستخدم `Decimal(10, 2)` وليس `Float`.
   - حفظ `productTitle` و`unitLabel` و`unitPriceMad` داخل `OrderItem` حتى لا تتغيّر الطلبات القديمة عند تعديل سعر منتج لاحقاً.
4. **تشغيل مرن بتكلفة `0` درهم (`Fallback` آمن):**
   - ملف `src/lib/prisma.ts` يوفّر `isDatabaseConfigured()`.
   - طبقة `src/modules/catalog/queries.ts` تقرأ من `PostgreSQL` فور ضبط `DATABASE_URL`، وتعود تلقائياً لبيانات العرض التجريبية (`sample-data.ts`) عند غيابه حتى يظل البناء والمعاينة يعملان بدون أخطاء.

## البدائل التي تم استبعادها
- **إجبار قاعدة بيانات مدفوعة في هذه المرحلة:** يخالف قيد الميزانية الصفرية (`0` درهم).
- **استخدام `Float` للأسعار:** يسبب أخطاء تقريب غير مقبولة في الطلبات والعمولات.
- **إضافة جداول الخدمات والسياحة الآن:** تعقيد مبكر مؤجل للمرحلة 3.

## الخطوات التالية
- اختيار مزود `PostgreSQL` مجاني (مثلاً: `Neon Free Tier` أو `Supabase Free Tier` أو `Docker PostgreSQL` محلياً) ووضع `DATABASE_URL` في `.env.local` فقط (خارج Git).
- تشغيل `npm run db:migrate` ثم `npm run db:seed`.
- في المرحلة التي تليها: تفعيل المصادقة و`RBAC` وربط `POST /api/vendor/apply` و`/api/admin/*` بالخادم.
