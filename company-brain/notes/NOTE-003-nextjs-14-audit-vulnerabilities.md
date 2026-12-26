# NOTE-003: ثغرات `npm audit` الست المرتبطة بـ `Next.js 14.2.35`

- **الحالة:** مفتوحة — يجب معالجتها في `PR` ترقية مستقل ومختبر
- **التصنيف:** مؤكد (`Fact`) — تم التحقق مباشرة بأمر `npm audit --package-lock-only --json`
- **تاريخ الرصد:** 2026-12-26
- **المصدر:** فحص `npm audit`
- **الملفات المعنية:**
  - `package.json`
  - `package-lock.json`
  - `next.config.mjs` و`.eslintrc.json` (متوقع تأثرهما عند الترقية الكبرى)

## ملخص الثغرات المؤكد
إجمالي التنبيهات: **`6` ثغرات** (`1 moderate`, `4 high`, `1 critical`):

| الحزمة | الخطورة | النطاق المتأثر | علاقة مباشرة؟ | الإصلاح المتاح عبر `npm audit` |
|---|---|---|---|---|
| `next` | `critical` | `<=16.3.0-preview.10` | نعم (`package.json`) | `next@16.5.3` (ترقية كبرى كاسرة) |
| `postcss` | `high` | `<=8.5.22` | لا (تابع لـ `next`) | عبر `next@16.5.3` |
| `eslint-config-next` | `high` | `14.0.5-canary.0 - 15.0.0-rc.1` | نعم (`devDependencies`) | `eslint-config-next@16.5.3` (ترقية كبرى كاسرة) |
| `@next/eslint-plugin-next` | `high` | `14.0.5-canary.0 - 15.0.0-rc.1` | لا (تابع لـ `eslint-config-next`) | عبر `eslint-config-next@16.5.3` |
| `glob` | `high` | `9.0.0 - 13.0.7` | لا (تابع لـ `eslint-config-next`) | عبر `eslint-config-next@16.5.3` |
| `minimatch` | `moderate` | `7.0.0 - 11.0.7` | لا (تابع لـ `eslint-config-next`) | عبر `eslint-config-next@16.5.3` |

## الأثر والمخاطر
- لا يُنصح بتشغيل `npm audit fix --force` بشكل أعمى لأن الانتقال من **`Next.js 14`** إلى **`Next.js 16.5.3`** (ومعه `React 19` وإعدادات `ESLint` و`params` غير المتزامنة في `App Router`) يتضمن تغييرات كاسرة (`Breaking Changes`).
- بعض تنبيهات `next` تشمل ثغرات خطرة (مثل `SSRF` و`DoS` و`RCE` على خوادم معينة أو معالجة `SVG`/`AVIF` في `Image Optimization`)، لذلك لا يجب تجاهلها قبل الإطلاق العام.

## الخطوة المقترحة
1. فتح فرع و`PR` مستقل لترقية `Next.js 14 → 16.5.3` (مع مراجعة `React` و`eslint-config-next` و`params` في `App Router` Routes/Pages).
2. التحقق الكامل عبر `CI`: `db:validate`, `db:generate`, `lint`, `typecheck`, `test`, `build` ثم معاينة `Vercel` وإعادة تشغيل `npm audit`.
3. تسجيل القرار في ملف `ADR` جديد عند اعتماد الترقية.
