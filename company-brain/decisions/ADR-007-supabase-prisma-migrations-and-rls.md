# ADR-007: إعداد `Supabase + Prisma` بالطريقة الصحيحة (`DIRECT_URL` + ترحيلات موثّقة + `RLS` + `bootstrap-admin`)

- **الحالة:** مقبول (Accepted)
- **التاريخ:** 2026-12-26
- **المقرر:** المؤسس (`cooperativelaprijcity-droid`)

## السياق
طلب المؤسس إتمام ربط **Supabase Free Tier** مع **Prisma** بالطريقة الصحيحة دون ترك أي إجراء أمني أو تشغيلي ناقص. عند مراجعة المستودع تبيّن وجود 4 فجوات ضرورية يجب إغلاقها قبل التشغيل الحي:
1. غياب `directUrl = env("DIRECT_URL")` داخل `prisma/schema.prisma` (المطلوب لعمل `Transaction pooler` في التطبيق و`Session pooler` في الترحيلات).
2. غياب مجلد الترحيلات الموثّقة `prisma/migrations/` (مما كان سيجبرنا على `db push` غير المتتبّع).
3. غياب تفعيل `Row Level Security (RLS)` على جداول `public` الـ 12 (لأن Supabase يربط `public` بواجهة `PostgREST` تلقائياً).
4. غياب سكريبت آمن لإنشاء أول حساب `SUPER_ADMIN` لأن التسجيل العام (`/api/auth/register`) يفرض دور `CUSTOMER` دائماً.

## القرار
1. **ثنائية الروابط (`DATABASE_URL` + `DIRECT_URL`):**
   - `DATABASE_URL` للاتصال عبر `Transaction-mode pooler` (منفذ `6543` مع `?pgbouncer=true`) في استعلامات التطبيق.
   - `DIRECT_URL` للاتصال عبر `Session-mode pooler` (منفذ `5432`، يدعم `IPv4`) لتنفيذ `prisma migrate deploy` و`prisma migrate dev`.
2. **ترحيلات SQL موثّقة داخل Git:**
   - `prisma/migrations/migration_lock.toml` (`provider = "postgresql"`).
   - `prisma/migrations/20261226000000_init/migration.sql` مولّد مباشرة عبر `prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script` لإنشاء الجداول الـ 12 والتعدادات والفهارس والمفاتيح الأجنبية.
   - `prisma/migrations/20261226000001_enable_rls/migration.sql` لتفعيل `ENABLE ROW LEVEL SECURITY` على جميع جداول `public` الـ 12 بدون سياسات عامة (ممنوع الوصول عبر `anon`/`authenticated` في `PostgREST`، ومسموح لمالك الجداول الذي يتصل عبره `Prisma` لأننا لا نفعّل `FORCE ROW LEVEL SECURITY`).
3. **إنشاء أول مدير عام بأمان (`prisma/bootstrap-admin.ts`):**
   - سكريبت `npm run db:bootstrap-admin` يقرأ `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` من متغيرات البيئة فقط، ويشفّر كلمة المرور بـ `hashPassword()` (`scrypt` + Salt عشوائي). لا توجد أي بيانات دخول داخل Git.
4. **أمر نشر الترحيلات:** إضافة `"db:deploy": "prisma migrate deploy"` في `package.json`.

## البدائل التي تم استبعادها
- **الاعتماد على `prisma db push` فقط:** لا يحفظ تاريخ تغييرات المخطط ولا يضمن تفعيل `RLS` تلقائياً في كل بيئة.
- **ترك `RLS` معطّلاً على Supabase:** يعرّض جداول المستخدمين والطلبات والمتاجر لمخاطر تسريب عبر مفتاح `PostgREST` العام.
- **كتابة بريد أو كلمة مرور المدير في `prisma/seed.ts`:** مخالفة أمنية صريحة لقواعد `AGENTS.md`.

## الخطوات المتبقية التي تحتاج إجراءً من المؤسس
- ضبط `DATABASE_URL` و`DIRECT_URL` (و`AUTH_SECRET` بطول 32+ حرفاً) بأمان خارج Git.
- تشغيل: `npm run db:deploy` ← `npm run db:seed` ← `npm run db:bootstrap-admin`.
- تفعيل `RLS` على جدول `_prisma_migrations` أيضاً داخل Supabase بعد أول ترحيل إن ظهر بتحذير في `Security Advisor`.
