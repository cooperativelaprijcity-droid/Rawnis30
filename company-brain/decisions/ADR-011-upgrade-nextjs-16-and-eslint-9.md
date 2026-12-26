# ADR-011: ترقية `Next.js 14.2.35 → 16.5.3` و`ESLint 8 → 9` وإغلاق ثغرات `npm audit`

- **الحالة:** مقبول (Accepted)
- **التاريخ:** 2026-12-26
- **المقرر:** معالجة **`NOTE-003`** بموافقة المؤسس (`cooperativelaprijcity-droid`)

## السياق
أظهر فحص `npm audit` (الموثّق في `NOTE-003`) وجود **`6` ثغرات** (`1 moderate`, `4 high`, `1 critical`) مرتبطة بالبقاء على `next@14.2.35` و`eslint-config-next@14.2.35` وتوابعهما (`postcss`, `@next/eslint-plugin-next`, `glob`, `minimatch`). لم يكن الإصلاح متاحاً إلا بترقية كبرى إلى `Next.js 16.5.3` في **`PR` مستقل ومختبر**.

## القرار
1. **ترقية الحزم الأساسية:**
   - `next`: `14.2.35` → **`16.5.3`** (`Turbopack`).
   - `eslint`: `8.57.1` → **`9.39.5`**.
   - `eslint-config-next`: `14.2.35` → **`16.5.3`** (استبدال `.eslintrc.json` بـ `eslint.config.mjs` وتحديث سكربت `lint` من `next lint` إلى `eslint .`).
   - `engines.node` في `package.json`: `>=18.18.0` → **`>=20.9.0`**.
2. **ترحيل واجهات `Next.js 16` الكاسرة:**
   - تحويل `params` إلى `Promise<{ ... }>` واستخدام `await` في جميع الصفحات وواجهات `API` العشر الديناميكية (`products/[slug]`, `stores/[slug]`, `api/orders/[id]`, `api/products/[slug]`, `api/stores/[slug]`, `api/vendor/orders/[id]/status`, `api/vendor/products/[id]`, `api/admin/stores/[id]`, `api/admin/stores/[id]/approve`, `api/admin/products/[id]`).
3. **إصلاح أخطاء `ESLint 9` (`react-hooks/set-state-in-effect`) بالطرق القياسية (دون تعطيل القاعدة):**
   - تحديث `AdminOrdersPanel.tsx` و`AdminProductsPanel.tsx` و`VendorDashboard.tsx` بجدولة التحميل الأولي عبر `queueMicrotask` مع إلغاء آمن (`cancelled`).
   - تحديث `src/modules/cart/cart-context.tsx` لاستخدام `useSyncExternalStore` لمزامنة `localStorage` دون وميض `hydration`.
4. **الإبقاء مؤقتاً على `React 18.3.1`:** لتقليل نطاق التغيير الكاسر في هذا الـ PR، لأن `lucide-react@0.468.0` لم تعلن توافقاً رسمياً مع `react@19` (يُعالج لاحقاً ضمن **`NOTE-007`**).

## نتائج التحقق الفعلية
- `npm audit`: **`0 vulnerabilities`** (انخفاض من `6` ثغرات إلى **`0`**).
- `npm run db:validate` و`npm run db:generate`: **نجاح**.
- `npm run lint` (`eslint .`): **نجاح** (`0` أخطاء، `4` تحذيرات `<img>` موجودة مسبقاً).
- `npm run typecheck`: **نجاح** (بما فيه الفحص البارد بدون مجلد `.next`).
- `npm test`: **`24 / 24`** اختباراً ناجحاً.
- `npm run build` (`Turbopack`): **نجاح** (`30 / 30` صفحة ثابتة/SSG).

## الآثار والخطوات التالية
- إغلاق **`NOTE-003`**.
- تسجيل تحذير `Next.js 16` حول تقادم دعم `React 18` في **`NOTE-007`**.
