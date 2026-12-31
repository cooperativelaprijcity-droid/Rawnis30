# ADR-014: الاكتشاف التلقائي للغة الجهاز واستكمال واجهات `AR / FR` (`/vendor`، `/admin`، `/privacy`، `/terms`)

- **الحالة:** مقبول (Accepted)
- **التاريخ:** 2026-12-31
- **المقرر:** بطلب من المؤسس (`cooperativelaprijcity-droid`) لاستكمال `ADR-012`

## السياق
بعد دمج **PR #16** (`ADR-012`: دعم `FR / LTR` وزر تبديل اللغة) و**PR #17** (`ADR-013`: تجهيز `Cloudflare R2`)، طلب المؤسس أن:
1. يتعرّف الموقع تلقائياً على **لغة جهاز/متصفح المستخدم** عند الزيارة الأولى دون تفضيل يدوي محفوظ.
2. تُترجم صفحات البائع والإدارة (`/vendor`, `/vendor/dashboard`, `/admin`) ومسودتا `/privacy` و`/terms` (مع إبقاء تنبيه المراجعة القانونية `NOTE-005`).
3. تُوثَّق الفجوات المتبقية (`API` / `metadata` / أعمدة `DB`) في ملف ملاحظة مستقل **`NOTE-009`**.

## القرار
1. **اكتشاف لغة الجهاز (`src/modules/i18n/config.ts` و`locale-context.tsx`):**
   - إضافة دالة `detectDeviceLocale` لقراءة `navigator.languages` / `navigator.language` واختيار أول لغة مدعومة (`fr` أو `ar`) وإلا العودة إلى `ar`.
   - أولوية القراءة في `getClientSnapshot`: `localStorage` اليدوي ← كوكي `rawnis30_locale` ← `detectDeviceLocale`.
   - الاستماع لحدث `languagechange` في المتصفح وتحديث الواجهة تلقائياً إذا لم يختر المستخدم لغةً يدوياً.
2. **ترجمة ثنائية الاتجاه لعناصر السلة (`src/modules/i18n/sample-catalog-fr.ts` و`src/app/cart/page.tsx`):**
   - إضافة `localizeCartItem` لترجمة عناصر السلة التجريبية المحفوظة في `localStorage` في الاتجاهين (`AR ↔ FR`)، وتطبيقها على القائمة المعروضة وملخص واتساب.
3. **مساعدات ترجمة بوابتي البائع والإدارة (`src/modules/i18n/onboarding-fr.ts`):**
   - ترجمة حالات طلبات الانضمام، جميع الجهات المغربية الـ 12 (مع الإبقاء على القيمة العربية المرسلة لـ `API` و`PostgreSQL` دون كسر التحقق)، بنود قائمة التحقق الميدانية السبعة، وأسماء التصنيفات.
4. **مغلّفات ثنائية اللغة مع إبقاء `metadata` على الخادم:**
   - إضافة `PrivacyPageView`, `TermsPageView` (مع إبقاء تنبيه «مسودة أولية قيد المراجعة القانونية» بارزاً باللغتين)، `VendorPageView`, `VendorDashboardPageView`, `AdminPageView`.
   - ترجمة `VendorApplicationForm`, `VendorDashboard` (بما فيها واجهة رفع صور `Cloudflare R2`), `AdminDashboard`, `AdminProductsPanel`, `AdminOrdersPanel`.
5. **توثيق الفجوات المتبقية:** إنشاء **`NOTE-009`**.

## التحقق والآثار
- لا تبعيات خارجية جديدة (`0` درهم).
- تغطي الاختبارات الآلية في `tests/i18n.test.ts` دالة `detectDeviceLocale` والترجمة ثنائية الاتجاه للسلة ومساعدات البائع والإدارة.
