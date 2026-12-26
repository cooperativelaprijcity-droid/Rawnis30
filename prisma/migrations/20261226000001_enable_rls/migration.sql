-- =============================================================================
-- Rawnis30 — تفعيل Row Level Security (RLS) لحماية جداول public في Supabase
-- =============================================================================
-- لماذا؟
-- Supabase يكشف جداول مخطط public عبر واجهة PostgREST إن لم يُفعّل RLS.
-- تفعيل RLS بدون سياسات (Policies) مفتوحة يمنع أدوار anon/authenticated تماماً
-- من قراءة أو تعديل بيانات المستخدمين والمتاجر والطلبات عبر المفتاح العام،
-- بينما يستمر Prisma (المتصل بدور مالك الجداول postgres) في العمل بشكل طبيعي.
-- ملاحظة: لا نستخدم FORCE ROW LEVEL SECURITY حتى لا يُمنع مالك الجداول (Prisma).
-- =============================================================================

ALTER TABLE "public"."users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."stores" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."product_images" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."carts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."cart_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."orders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."order_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."commissions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."reviews" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."audit_logs" ENABLE ROW LEVEL SECURITY;
