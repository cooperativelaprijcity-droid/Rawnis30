# 19 — سجل القرارات (`ADR — Architecture Decision Records`)

أي قرار استراتيجي أو تقني مهم يُسجّل هنا حتى نفهم لاحقاً **لماذا** اتخذنا القرار وما البدائل التي استبعدناها.

## الفهرس

| الرقم | العنوان | الحالة | التاريخ |
|---|---|---|---|
| [`ADR-001`](ADR-001-foundation-and-scope.md) | اعتماد Rawnis30، الميزانية الصفرية، المعمارية، ونطاق MVP | مقبول (Accepted) | 2026-12-23 |
| [`ADR-002`](ADR-002-phase-1-ui-scaffold.md) | هيكل المرحلة 1 (Next.js 14.2.35 + Tailwind + RTL) | مقبول (Accepted) | 2026-12-24 |
| [`ADR-003`](ADR-003-vendor-onboarding-and-admin-preview.md) | نموذج انضمام البائع ونسخة أولى من لوحة الإدارة (`/admin`) | مقبول (Accepted) | 2026-12-24 |
| [`ADR-004`](ADR-004-prisma-postgresql-schema.md) | تصميم مخطط `PostgreSQL + Prisma` مع وضع احتياطي للعرض التجريبي | مقبول (Accepted) | 2026-12-24 |
| [`ADR-005`](ADR-005-auth-rbac-and-api-routes.md) | تفعيل المصادقة المبدئية و`RBAC` ونقاط `API` الأساسية مع تحقق `Zod` | مقبول (Accepted) | 2026-12-24 |
| [`ADR-006`](ADR-006-vendor-apis-and-ui-wiring.md) | نقاط `API` الخاصة بلوحة البائع وربط واجهات `/vendor` و`/admin` و`/cart` | مقبول (Accepted) | 2026-12-24 |
| [`ADR-007`](ADR-007-supabase-prisma-migrations-and-rls.md) | إعداد `Supabase + Prisma` بالطريقة الصحيحة (`DIRECT_URL` + ترحيلات موثّقة + `RLS` + `bootstrap-admin`) | مقبول (Accepted) | 2026-12-26 |
| [`ADR-008`](ADR-008-runtime-hardening-and-consistency.md) | تحصين الجلسات، إعادة المخزون عند الإلغاء، مراجعة تعديل المنتجات، وتحديث `ISR` | مقبول (Accepted) | 2026-12-26 |
| [`ADR-009`](ADR-009-admin-moderation-vendor-dashboard-and-ci.md) | لوحة البائع (`/vendor/dashboard`)، مراجعة المنتجات والطلبات في `/admin`، الجلسة في `Header`، و`CI` | مقبول (Accepted) | 2026-12-26 |
| [`ADR-010`](ADR-010-rate-limiting-customer-orders-seo-and-legal-drafts.md) | `Rate Limiting`، صفحة `/orders`، `SEO/Manifest`، مسودات الخصوصية والشروط، وتنبيه `npm audit` | مقبول (Accepted) | 2026-12-26 |
| [`ADR-011`](ADR-011-upgrade-nextjs-16-and-eslint-9.md) | ترقية `Next.js 14.2.35 → 16.5.3` و`ESLint 8 → 9` وإغلاق ثغرات `npm audit` الست | مقبول (Accepted) | 2026-12-26 |
| [`ADR-012`](ADR-012-bilingual-ar-fr-i18n-architecture.md) | دعم ثنائية اللغة (`AR / RTL` ↔ `FR / LTR`) وزر التبديل بدون تبعيات خارجية | مقبول (Accepted) | 2026-12-31 |
| [`ADR-013`](ADR-013-cloudflare-r2-media-upload-scaffold.md) | تجهيز وحدة رفع الصور السحابي (`Cloudflare R2`) بـ `AWS4-HMAC-SHA256` بدون تبعيات خارجية | مقبول (Accepted) | 2026-12-31 |
| [`ADR-014`](ADR-014-device-locale-and-full-portal-i18n.md) | الاكتشاف التلقائي للغة الجهاز واستكمال ترجمة `AR/FR` لبوابات البائع والإدارة والمسودات القانونية | مقبول (Accepted) | 2026-12-31 |
| [`ADR-015`](ADR-015-customer-home-work-with-us-and-brand-colors.md) | تخصيص الرئيسية للعملاء، صفحة «اعمل معنا» (`/work-with-us`)، ولوحة الألوان الجديدة (`#E10600` / `#0B8F3B` / `#FFFFFF` / `#D4AF37`) | مقبول (Accepted) | 2027-01-01 |

## قالب قرار جديد (`ADR-XXX-title.md`)
```markdown
# ADR-XXX: عنوان القرار
- الحالة: مقترح / مقبول / مستبدل
- التاريخ: YYYY-MM-DD

## السياق
## القرار
## البدائل التي تم رفضها
## الآثار والمخاطر
```
