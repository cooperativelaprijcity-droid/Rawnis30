import Link from "next/link";
import { ArrowRight, ShieldAlert } from "lucide-react";

export const metadata = {
  title: "سياسة الخصوصية (مسودة)",
  description:
    "مسودة أولية لسياسة الخصوصية في النسخة التجريبية من Rawnis30 — تتطلب مراجعة قانونية رسمية قبل الإطلاق العام.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
      >
        <ArrowRight className="h-4 w-4" />
        <span>العودة إلى الرئيسية</span>
      </Link>

      <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <p>
            <strong>مسودة أولية قيد المراجعة القانونية:</strong> هذه الصفحة ليست
            استشارة قانونية ولا صيغة نهائية. يجب مراجعتها واعتمادها من طرف مختص
            قانوني في المغرب (بما يتوافق مع القانون <span dir="ltr">09-08</span>{" "}
            و<span dir="ltr">CNDP</span>) قبل الإطلاق التجاري العام أو جمع بيانات
            العملاء على نطاق واسع.
          </p>
        </div>
      </div>

      <article className="mt-8 space-y-6 text-sm leading-relaxed text-ink-muted">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          سياسة الخصوصية — Rawnis30 (مسودة)
        </h1>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">1. البيانات التي نجمعها</h2>
          <p>
            في النسخة التجريبية (<span dir="ltr">MVP</span>)، تُجمع فقط البيانات
            الضرورية لإنشاء الحساب أو تأكيد وتوصيل الطلبات عند الاستلام (
            <span dir="ltr">COD</span>): الاسم، رقم الهاتف أو واتساب، المدينة،
            عنوان التوصيل، والبريد الإلكتروني للحسابات المسجّلة.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">2. بيانات الدفع</h2>
          <p>
            لا تخزّن المنصة أي بيانات بطاقات بنكية داخل قاعدة بياناتها، وتعتمد في
            هذه المرحلة على الدفع عند الاستلام (<span dir="ltr">COD</span>) فقط.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">3. الحماية والصلاحيات</h2>
          <p>
            تُشفَّر كلمات المرور بخوارزمية <span dir="ltr">scrypt</span>، وتُحمى
            الجلسات بملفات <span dir="ltr">HttpOnly</span> موقّعة، وتُقيَّد بيانات
            البائعين والطلبات وفق صلاحيات <span dir="ltr">RBAC</span> مع تسجيل
            العمليات الإدارية الحساسة في <span dir="ltr">AuditLog</span>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">4. الموافقة وحذف البيانات</h2>
          <p>
            <strong>مطلوب تحديده قبل الإطلاق العام:</strong> آلية التواصل الرسمية
            لطلب الاطلاع على البيانات أو تعديلها أو حذفها، ومدة الاحتفاظ بها، وأي
            أدوات تحليل أو مراسلات تسويقية مستقبلية (لن تُفعَّل دون موافقة صريحة).
          </p>
        </section>
      </article>
    </div>
  );
}
