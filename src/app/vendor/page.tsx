import Link from "next/link";
import { ArrowRight, Camera, CheckCircle2, Smartphone } from "lucide-react";

export const metadata = {
  title: "انضم كتعاونية أو حرفي",
  description: "طريقة الانضمام إلى النسخة التجريبية الأولى من منصة Rawnis30.",
};

export default function VendorPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowRight className="h-4 w-4" />
        <span>العودة إلى الرئيسية</span>
      </Link>

      <div className="mt-6 space-y-4">
        <p className="text-xs font-semibold text-clay">لوحة البائع — المرحلة 1</p>
        <h1 className="text-3xl font-bold leading-snug text-ink sm:text-4xl">
          انضم إلى الدفعة الأولى من تعاونيات وحرفيي Rawnis30
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
          نعمل حالياً على استقطاب أول 5 إلى 10 تعاونيات وحرفيين لاختبار المنصة
          مجاناً دون اشتراك شهري. لوحة إضافة المنتجات وتسجيل الدخول ستُفعّل في
          الخطوة التالية بعد ربط قاعدة البيانات (<span dir="ltr">PostgreSQL + Prisma</span>).
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-sand-200 bg-white p-5">
          <Camera className="h-5 w-5 text-clay" />
          <h2 className="mt-3 text-base font-bold text-ink">صور واضحة ومنتج حقيقي</h2>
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
            لا اشتراكات شهرية في مرحلة الاختبار؛ كل اتفاق على الشحن والعمولة يُوثّق
            مسبقاً.
          </p>
        </div>
      </div>

      <div className="mt-10 rounded-2xl border border-sand-200 bg-sand-100/70 p-6">
        <h2 className="text-lg font-bold text-ink">ما الذي يُبنى تقنياً هنا لاحقاً؟</h2>
        <ul className="mt-3 space-y-2 text-sm text-ink-muted">
          <li>• نموذج تسجيل طلب انضمام وحالة مراجعة الإدارة (<span dir="ltr">PENDING / APPROVED</span>).</li>
          <li>• لوحة مبسطة لإضافة وتعديل المنتجات والمخزون من الهاتف.</li>
          <li>• متابعة الطلبات وتغيير حالتها وإدخال العمولات.</li>
        </ul>
      </div>
    </div>
  );
}
