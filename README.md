# Rawnis30 — Company Brain & Digital Marketplace Platform

> **الحالة الحالية:** المرحلة 1 — `MVP` (الواجهات ثنائية اللغة `AR/FR` + `/orders` + `/vendor/dashboard` + وحدة رفع الصور `Cloudflare R2` الجاهزة برمجياً + مراجعة المنتجات والطلبات في `/admin` + `API` + `Auth/RBAC` + `Rate Limiting` + `SEO/Manifest` + مسودات `/privacy` و`/terms` + `Prisma/Supabase Migrations & RLS` + `CI`)
> **الوضع القانوني الحالي:** مبادرة فردية (Individual / Solo Founder)
> **الميزانية الحالية:** `0` درهم (الاعتماد على الخطط المجانية Free Tiers فقط)
> **فئة الإطلاق الأولى (MVP):** منتجات التعاونيات المغربية والصناعة التقليدية
> **آخر تحديث:** 2026-12-31

## ما هو Rawnis30؟

**Rawnis30** هو مشروع لمنظومة رقمية مغربية متكاملة (**Digital Business Ecosystem**) وليست مجرد متجر إلكتروني. تهدف المنصة إلى رقمنة منتجات وخدمات التعاونيات والحرفيين والمنتجين المحليين في المغرب وربطهم بالأسواق المحلية والدولية، مع قابلية التوسع لاحقاً إلى الخدمات والسياحة.

هذا المستودع هو **المصدر الواحد للحقيقة (Single Source of Truth)** ويجمع:
1. **Company Brain** — جميع الوثائق الاستراتيجية والتجارية والتقنية والقرارات (`ADR-001` إلى `ADR-014`) والملاحظات المستقلة داخل [`company-brain/`](company-brain/README.md) و[`company-brain/notes/`](company-brain/notes/README.md).
2. **الكود المصدري للمنصة** داخل `src/` ومخطط وترحيلات قاعدة البيانات داخل `prisma/`.

## خريطة المستودع

| المسار | الوظيفة |
|---|---|
| [`AGENTS.md`](AGENTS.md) | قواعد إلزامية لأي وكيل ذكاء اصطناعي يعمل على المشروع |
| [`company-brain/`](company-brain/README.md) | عقل الشركة: الهوية، الاستراتيجية، نموذج العمل، التقنية، قاعدة البيانات، القرارات، و[`notes/`](company-brain/notes/README.md) |
| `src/` | كود المنصة (`Next.js 16` + `React 19` + `App Router` + `API Routes` + `Auth/RBAC` + `Rate Limiting` + `Zod` + `SEO/Manifest`) |
| `prisma/` | مخطط `PostgreSQL` (`12` جدولاً) والترحيلات الموثّقة (`init` + `RLS`) و`seed.ts` و`bootstrap-admin.ts` |
| `public/` | الصور والملفات الثابتة |
| `tests/` | الاختبارات الآلية (`node:test` عبر `tsx --test tests/*.test.ts`) |
| `.github/` | فحص تلقائي (`GitHub Actions CI`) وقوالب المهام (`Issues`) وطلبات الدمج (`Pull Requests`) |
| [`.env.example`](.env.example) | أسماء متغيرات البيئة المطلوبة (دون أسرار حقيقية) |

## حقائق مؤكدة vs أمور لم تُحسم بعد

### مؤكد
- الاسم والعلامة التجارية: **Rawnis30**.
- المستودع الرسمي: `cooperativelaprijcity-droid/Rawnis30`.
- الميزانية الحالية: `0` درهم.
- فئة البداية: منتجات التعاونيات والصناعة التقليدية.
- الوضع الحالي: مشروع فردي (تطوير تدريجي والعمل غالباً من الهاتف).

### لم يُحسم بعد (TBD)
- المدينة أو الجهة الأولى للإطلاق التجريبي (Pilot).
- أول 5 إلى 10 تعاونيات/حرفيين مشاركين.
- اسم النطاق (Domain) عند الانتقال من الخطط المجانية.
- الشكل القانوني الرسمي قبل تفعيل الدفع الإلكتروني وتحصيل العمولات آلياً.

## قواعد العمل السريعة

- اقرأ [`AGENTS.md`](AGENTS.md) و[`company-brain/decisions/ADR-001-foundation-and-scope.md`](company-brain/decisions/ADR-001-foundation-and-scope.md) قبل أي تعديل.
- لا تُضف أي أداة مدفوعة أو تعقيد غير ضروري.
- كل تغيير مهم يمر عبر `Branch` ثم `Pull Request` صغير وواضح.
- لا تحفظ كلمات مرور أو مفاتيح API داخل المستودع أبداً.

## مستودعات سابقة للمرجع فقط

- `maroc-local-hub-specification`: مسودات مواصفات قديمة يمكن اقتباس المفيد منها بعد التنقيح، لكنها ليست المرجع الرسمي.
- `saidani`: نموذج أولي سابق (`Next.js + Firebase`) يُستخدم كمرجع تعليمي فقط؛ المنصة الرسمية هنا تعتمد **PostgreSQL + Prisma**.