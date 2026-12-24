# ADR-002: هيكل المرحلة 1 (Next.js 14 + Tailwind CSS + RTL)

- **الحالة:** مقبول (Accepted)
- **التاريخ:** 2026-12-24
- **المقرر:** المؤسس (`cooperativelaprijcity-droid`)

## السياق
بعد دمج **PR #1** وتأسيس `Company Brain`، طلب المؤسس البدء بالخطوة (ج): إنشاء هيكل المرحلة 1 باستخدام `Next.js + TypeScript + Tailwind CSS` بتصميم متجاوب مع الهاتف (`Mobile-First`) ويدعم العربية (`RTL`).

## القرار
1. **إصدار Next.js مصحّح أمنياً:** اعتماد `next@14.2.35` (تجنباً لثغرات الإصدارات الأقدم في سلسلة 14.2) مع `React 18` و`TypeScript` و`Tailwind CSS 3.4` و`lucide-react`.
2. **البنية الداخلية (`Modular Monolith`):**
   - `src/app/` — الصفحات (`/`، `/products/[slug]`، `/stores/[slug]`، `/cart`، `/vendor`).
   - `src/modules/catalog/` — أنواع البيانات، بيانات العرض التجريبية، وطبقة استعلامات (`queries.ts`) قابلة للاستبدال لاحقاً بـ `Prisma + PostgreSQL`.
   - `src/modules/cart/` — سلة المشتريات عبر `React Context` و`localStorage`.
   - `src/components/` — مكونات واجهة موحدة وقابلة لإعادة الاستخدام.
3. **الشفافية في بيانات العرض:** جميع المنتجات والتعاونيات المعروضة حالياً تحمل وسم «نموذج عرض تجريبي» ولا تمثل عقوداً أو مبيعات حقيقية بعد.
4. **الهوية البصرية الأولية:** لوحة ألوان مغربية هادئة وعصرية (`sand` دافئ، `ink` داكن، `clay` ترابي، `olive` زيتي) مع خط `IBM Plex Sans Arabic`.

## الخطوة التالية
ربط `PostgreSQL + Prisma` (`prisma/schema.prisma`) واستبدال `sample-data.ts` ببيانات حقيقية، ثم بناء نماذج تسجيل البائعين وإدارة المنتجات والطلبات.
