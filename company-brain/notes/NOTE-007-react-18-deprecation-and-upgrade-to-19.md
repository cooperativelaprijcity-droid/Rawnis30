# NOTE-007: تحذير تقادم دعم `React 18` في `Next.js 16` والترقية المستقبلية إلى `React 19`

- **الحالة:** مُعالجة (`2026-12-31` — تمت الترقية وإزالة التحذير)
- **التصنيف:** مؤكد (`Fact`) — ظهر كتحذير أثناء `npm run build` على `Next.js 16.5.3`
- **تاريخ الرصد:** 2026-12-26
- **المصدر:** ترقية `Next.js 16.5.3` (`ADR-011`)
- **الملفات المعنية:**
  - `package.json` (`react`, `react-dom`, `@types/react`, `@types/react-dom`, `lucide-react`)
  - `package-lock.json`

## نص التحذير (سابقاً)
`React 18 support is deprecated in Next.js 16 and will be removed in Next.js 17. Please upgrade to React 19.`

## السبب في التأجيل السابق
- حزمة `lucide-react@0.468.0` السابقة كانت تُعرّف `peerDependencies.react` على `^16.5.1 || ^17.0.0 || ^18.0.0 || ^19.0.0-rc` (لا تشمل `^19.0.0` المستقرة).
- أبقينا `React 18.3.1` مؤقتاً لتقليل المخاطر داخل PR ترقية `Next.js 16` (`ADR-011`).

## المعالجة ونتائج التحقق (`2026-12-31`)
تمت الترقية في فرع `chore/upgrade-react-19` دون وجود دوال `React 18` مهجورة في `src/`:
- `react`: `^18.3.1` ← **`^19.3.1`**
- `react-dom`: `^18.3.1` ← **`^19.3.1`**
- `lucide-react`: `^0.468.0` ← **`^1.98.0`** (يدعم `peerDependencies.react: ^19.0.0` رسمياً)
- `@types/react`: `^18.3.18` ← **`^19.3.4`**
- `@types/react-dom`: `^18.3.5` ← **`^19.3.0`**

### نتائج الفحص المحلي
- `npm run db:validate` و`npm run db:generate`: **نجاح**.
- `npm run lint` (`eslint .`): **نجاح** (`0` أخطاء، `4` تحذيرات `<img>` موجودة مسبقاً).
- `npm run typecheck`: **نجاح** (`0` أخطاء).
- `npm test`: **`24 / 24`** اختباراً ناجحاً (`0` فشل).
- `npm run build` (`Next.js 16.5.3 Turbopack`): **نجاح** (`30 / 30` صفحة، اختفى تحذير تقادم `React 18`).
- `npm audit`: **`0 vulnerabilities`**.
