# NOTE-007: تحذير تقادم دعم `React 18` في `Next.js 16` والترقية المستقبلية إلى `React 19`

- **الحالة:** مفتوحة (غير عاجلة — لا تمنع البناء أو الأمان حالياً)
- **التصنيف:** مؤكد (`Fact`) — ظهر كتحذير أثناء `npm run build` على `Next.js 16.5.3`
- **تاريخ الرصد:** 2026-12-26
- **المصدر:** ترقية `Next.js 16.5.3` (`ADR-011`)
- **الملفات المعنية:**
  - `package.json` (`react`, `react-dom`, `@types/react`, `@types/react-dom`, `lucide-react`)

## نص التحذير
`React 18 support is deprecated in Next.js 16 and will be removed in Next.js 17. Please upgrade to React 19.`

## السبب في التأجيل
- حزمة `lucide-react@0.468.0` الحالية تُعرّف `peerDependencies.react` على `^16.5.1 || ^17.0.0 || ^18.0.0 || ^19.0.0-rc` (لا تشمل `^19.0.0` المستقرة بعد).
- أبقينا `React 18.3.1` لتقليل المخاطر داخل PR ترقية `Next.js 16` (`ADR-011`).

## الخطوة المقترحة لاحقاً
- فتح `PR` مستقل لترقية `lucide-react` إلى إصدار يدعم `React 19` رسمياً ثم ترقية `react` و`react-dom` و`@types/react` و`@types/react-dom` إلى `19.x` والتحقق الكامل عبر `CI` والبناء.
