# NOTE-002: مزامنة `README.md` الرئيسي بعد دمج `PR #11` (`ADR-010`)

- **الحالة:** مُعالجة (تم تحديث `README.md` في نفس هذا الفرع)
- **التصنيف:** مؤكد (`Fact`)
- **تاريخ الرصد:** 2026-12-26
- **المصدر:** مراجعة `PR #11`
- **الملفات المعنية:**
  - `README.md`
  - `company-brain/README.md`

## الوصف
عند دمج `PR #11` (إضافة `Rate Limiting`، صفحة `/orders`، ملفات `robots.ts` و`sitemap.ts` و`manifest.ts`، ومسودتي `/privacy` و`/terms`)، تم تحديث `ADR-010` و`decisions/README.md` و`api/README.md` و`roadmap/README.md`، بينما بقي ملف `README.md` الرئيسي يعكس حالة `PR #10` فقط.

## الحل المنفّذ
- تحديث سطر الحالة وخريطة المستودع في `README.md` لإظهار:
  - صفحة سجل طلبات العميل `/orders`
  - `Rate Limiting` و`SEO/Manifest` ومسودات الخصوصية والشروط (`ADR-010`)
  - قسم `company-brain/notes/` للملاحظات المتتابعة.
