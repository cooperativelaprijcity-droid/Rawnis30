# NOTE-006: ربط `Supabase` الحي وحسم مدينة الإطلاق التجريبي وأول التعاونيات

- **الحالة:** مفتوحة (إجراء من خارج الكود / قرار مؤسس)
- **التصنيف:** مؤجل / قرار مؤسس (`TBD`)
- **تاريخ الرصد:** 2026-12-26
- **المصدر:** `README.md` و`company-brain/roadmap/README.md` و`ADR-007` إلى `ADR-010`
- **الملفات المعنية:**
  - `.env.example` (أسماء المتغيرات فقط — دون أسرار)
  - `prisma/schema.prisma`
  - `prisma/migrations/`
  - `prisma/seed.ts`
  - `prisma/bootstrap-admin.ts`
  - `company-brain/operations/cooperative-onboarding-checklist.md`

## ما هو مطلوب لإغلاق هذه الملاحظة
### أ) تقنياً (خارج Git — بدون مشاركة الأسرار في المحادثة أو المستودع)
1. ضبط متغيرات البيئة في `Vercel` (و`.env.local` عند التطوير):
   - `DATABASE_URL` (رابط Transaction pooler — المنفذ `6543` مع `?pgbouncer=true`)
   - `DIRECT_URL` (رابط Session pooler — المنفذ `5432`)
   - `AUTH_SECRET` (مفتاح عشوائي قوي لا يقل عن 32 حرفاً)
2. تشغيل الأوامر بالترتيب:
   - `npm run db:deploy`
   - `npm run db:seed` (عند الحاجة لبيانات عرض أولية)
   - `npm run db:bootstrap-admin` (بعد ضبط `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` مؤقتاً ثم حذفها)
3. اختبار المسار الحي الكامل من الهاتف: `/` ← `/login` ← `/vendor` ← `/admin` ← `/vendor/dashboard` ← `/cart` ← `/orders`.

### ب) ميدانياً واستراتيجياً (`TBD`)
1. تحديد المدينة أو الجهة الأولى للإطلاق التجريبي (`Pilot`).
2. استقطاب وتأهيل أول `5` إلى `10` تعاونيات/حرفيين باستعمال `cooperative-onboarding-checklist.md`.
3. حسم اسم النطاق (`Domain`) عند الانتقال من النطاق المجاني.
