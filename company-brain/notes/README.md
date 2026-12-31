# 20 — سجل الملاحظات والمتابعات (`company-brain/notes`)

يجمع هذا المجلد كل ملاحظة تقنية أو أمنية أو قانونية أو تشغيلية في **ملف خاص مستقل** حتى لا تضيع وسط المحادثات ويسهل متابعتها وإغلاقها من الهاتف.

## الفهرس

| الرقم | الملف | العنوان | التصنيف | الحالة |
|---|---|---|---|---|
| `NOTE-001` | [`NOTE-001-login-rate-limit-ip-scope.md`](NOTE-001-login-rate-limit-ip-scope.md) | نطاق `Rate Limiting` في `POST /api/auth/login` ومحدد الذاكرة على `Serverless` | مؤكد (`Fact`) | مُعالجة جزئياً (Redis لاحقاً) |
| `NOTE-002` | [`NOTE-002-readme-sync-after-pr11.md`](NOTE-002-readme-sync-after-pr11.md) | مزامنة `README.md` الرئيسي بعد دمج `PR #11` (`ADR-010`) | مؤكد (`Fact`) | مُعالجة |
| `NOTE-003` | [`NOTE-003-nextjs-14-audit-vulnerabilities.md`](NOTE-003-nextjs-14-audit-vulnerabilities.md) | ثغرات `npm audit` الست المرتبطة بـ `Next.js 14.2.35` و`eslint-config-next@14` | مؤكد (`Fact`) | مُعالجة (`0` ثغرات) |
| `NOTE-004` | [`NOTE-004-vendor-orders-multivendor-flag.md`](NOTE-004-vendor-orders-multivendor-flag.md) | الفرع القديم `feat/vendor-dashboard-ui` وغياب وسم `isMultiVendor` في `GET /api/vendor/orders` | مؤكد (`Fact`) | مُعالجة برمجياً |
| `NOTE-005` | [`NOTE-005-legal-review-privacy-and-terms.md`](NOTE-005-legal-review-privacy-and-terms.md) | المراجعة القانونية الرسمية لمسودتي `/privacy` و`/terms` في المغرب | مطلوب مراجعته قانونياً | مؤجلة لما بعد بناء المنصة |
| `NOTE-006` | [`NOTE-006-live-supabase-and-pilot-setup.md`](NOTE-006-live-supabase-and-pilot-setup.md) | ربط `Supabase` الحي وحسم مدينة الإطلاق التجريبي وأول التعاونيات | مؤجل / قرار مؤسس (`TBD`) | مفتوحة |
| `NOTE-007` | [`NOTE-007-react-18-deprecation-and-upgrade-to-19.md`](NOTE-007-react-18-deprecation-and-upgrade-to-19.md) | تحذير تقادم دعم `React 18` في `Next.js 16` والترقية إلى `React 19` و`lucide-react 1.x` | مؤكد (`Fact`) | مُعالجة (`React 19.3.1`) |
| `NOTE-008` | [`NOTE-008-cloudflare-r2-live-setup.md`](NOTE-008-cloudflare-r2-live-setup.md) | خطوات التفعيل الحي لـ `Cloudflare R2` (خطة مجانية — خارج Git) | مؤجل / قرار مؤسس (`TBD`) | مفتوحة |
| `NOTE-009` | [`NOTE-009-remaining-bilingual-gaps.md`](NOTE-009-remaining-bilingual-gaps.md) | ما تبقى لتدويل الخادم وقاعدة البيانات (`API` / `metadata` / حقول `DB` ثنائية اللغة) | مؤكد (`Fact`) | مفتوحة |

## قالب ملاحظة جديدة (`NOTE-XXX-short-slug.md`)

```markdown
# NOTE-XXX: عنوان الملاحظة

- **الحالة:** مفتوحة / مُعالجة / مؤجلة
- **التصنيف:** مؤكد (`Fact`) / افتراض يحتاج اختباراً / مطلوب مراجعته قانونياً أو مالياً
- **تاريخ الرصد:** YYYY-MM-DD
- **المصدر:** (مثلاً PR / مراجعة كود / `npm audit`)
- **الملفات المعنية:** مسارات دقيقة

## الوصف
## الأثر والمخاطر
## الخطوة المقترحة
```
