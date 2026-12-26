# NOTE-003: ثغرات `npm audit` الست المرتبطة بـ `Next.js 14.2.35`

- **الحالة:** مُعالجة (عبر ترقية **`Next.js 16.5.3`** و**`ESLint 9`** — `ADR-011`)
- **التصنيف:** مؤكد (`Fact`) — تم التحقق مباشرة بأمر `npm audit`
- **تاريخ الرصد:** 2026-12-26
- **تاريخ الإغلاق:** 2026-12-26
- **الملفات المعنية:**
  - `package.json` و`package-lock.json`
  - `eslint.config.mjs` (بدل `.eslintrc.json`)
  - جميع الصفحات وواجهات `API` العشر الديناميكية (`params: Promise<...>`)

## النتيجة الفعلية بعد الترقية (`ADR-011`)
- **`next`:** ترقية من `14.2.35` إلى **`16.5.3`**.
- **`eslint` و`eslint-config-next`:** ترقية إلى **`9.39.5`** و**`16.5.3`**.
- **`npm audit`:** **`found 0 vulnerabilities`** (انخفاض من `6` ثغرات — `1 moderate, 4 high, 1 critical` — إلى **`0`**).
- **`db:validate`, `db:generate`, `lint`, `typecheck`, `test` (`24/24`), `build` (`Turbopack`):** كلها ناجحة.
- ملاحظة متابعة نتجت عن الترقية: تحذير تقادم دعم `React 18` في `Next.js 16` — مسجّل في ملف مستقل **[`NOTE-007`](NOTE-007-react-18-deprecation-and-upgrade-to-19.md)**.
