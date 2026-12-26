import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Smartphone,
} from "lucide-react";
import { VendorApplicationForm } from "@/components/VendorApplicationForm";

export const metadata = {
  title: "انضم كتعاونية أو حرفي",
  description:
    "نموذج أولي لطلب انضمام التعاونيات والحرفيين إلى النسخة التجريبية من منصة Rawnis30.",
};

export default function VendorPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة إلى الرئيسية</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/vendor/dashboard"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-sand-50 transition-colors hover:bg-clay"
          >
            <span>لوحة البائع (المنتجات والطلبات)</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>

          <Link
            href="/admin"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-4 text-xs font-semibold text-ink transition-colors hover:border-clay hover:text-clay"
          >
            <ClipboardCheck className="h-4 w-4 text-clay" />
            <span>لوحة المراجعة التجريبية</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <p className="text-xs font-semibold text-clay">لوحة البائع — المرحلة 1</p>
        <h1 className="text-3xl font-bold leading-snug text-ink sm:text-4xl">
          انضم إلى الدفعة الأولى من تعاونيات وحرفيي Rawnis30
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
          نستعد لاستقطاب أول 5 إلى 10 تعاونيات وحرفيين لاختبار المنصة مجاناً
          دون اشتراك شهري. يمكنك الآن تجربة نموذج طلب الانضمام أدناه، ثم مراجعته
          عبر صفحة <span dir="ltr">/admin</span> وقائمة التحقق الميدانية.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-sand-200 bg-white p-5">
          <Camera className="h-5 w-5 text-clay" />
          <h2 className="mt-3 text-base font-bold text-ink">
            صور واضحة ومنتج حقيقي
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            يمكن التقاط الصور بهاتف ذكي في ضوء طبيعي مع سعر ووحدة واضحة.
          </p>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-5">
          <Smartphone className="h-5 w-5 text-olive" />
          <h2 className="mt-3 text-base font-bold text-ink">إدارة من الهاتف</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            توفر رقم واتساب لتأكيد الطلبات وتحديث المخزون خلال 24 ساعة.
          </p>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-5">
          <CheckCircle2 className="h-5 w-5 text-ink" />
          <h2 className="mt-3 text-base font-bold text-ink">شروط شفافة</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            لا اشتراكات شهرية في مرحلة الاختبار؛ كل اتفاق على الشحن والعمولة
            يُوثّق مسبقاً.
          </p>
        </div>
      </div>

      <div className="mt-10">
        <VendorApplicationForm />
      </div>

      <div className="mt-8 rounded-2xl border border-sand-200 bg-sand-100/70 p-6">
        <h2 className="text-lg font-bold text-ink">
          الخطوة التقنية التالية بعد ربط قاعدة البيانات
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-ink-muted">
          <li>
            • استبدال الحفظ المحلي (<span dir="ltr">localStorage</span>) بجداول{" "}
            <span dir="ltr">User / Store / AuditLog</span> في{" "}
            <span dir="ltr">PostgreSQL + Prisma</span>.
          </li>
          <li>
            • تفعيل المصادقة ونظام الصلاحيات (<span dir="ltr">RBAC</span>) قبل
            استقبال أي بيانات حقيقية أو نشر لوحة الإدارة.
          </li>
          <li>
            • إضافة إدارة المنتجات والمخزون وطلبات <span dir="ltr">COD</span>{" "}
            من الهاتف لكل بائع معتمد.
          </li>
        </ul>
      </div>
    </div>
  );
}
