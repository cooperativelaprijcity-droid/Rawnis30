import Link from "next/link";
import { ArrowRight, ShieldAlert } from "lucide-react";

export const metadata = {
  title: "شروط الاستخدام (مسودة)",
  description:
    "مسودة أولية لشروط الاستخدام في النسخة التجريبية من Rawnis30 — تتطلب مراجعة قانونية رسمية قبل الإطلاق العام.",
};

export default function TermsPage() {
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
            قانوني في المغرب (بما فيها مقتضيات حماية المستهلك{" "}
            <span dir="ltr">31-08</span> والتجارة الإلكترونية والشكل القانوني
            المناسب) قبل الإطلاق التجاري الكامل.
          </p>
        </div>
      </div>

      <article className="mt-8 space-y-6 text-sm leading-relaxed text-ink-muted">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          شروط الاستخدام — Rawnis30 (مسودة)
        </h1>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">1. دور المنصة</h2>
          <p>
            تعمل منصة <strong>Rawnis30</strong> (حالياً كمبادرة فردية في مرحلة
            التجربة <span dir="ltr">MVP</span>) كوسيط رقمي يربط التعاونيات
            والحرفيين المحليين بالعملاء. المنتجات والأسعار المعروضة بوسم تجريبي هي
            للعرض فقط.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">2. الأسعار والطلبات والتوصيل</h2>
          <p>
            تُعرض الأسعار بالدرهم المغربي (<span dir="ltr">MAD</span>)، ويُعتمد في
            هذه المرحلة على الدفع عند الاستلام (<span dir="ltr">COD</span>) مع
            تأكيد التوفر ومصاريف الشحن يدوياً حسب المدينة قبل الإرسال.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">3. التزامات البائعين ومحتوى المنتجات</h2>
          <p>
            تُراجع طلبات البائعين والمنتجات الجديدة (أو تعديلات السعر والوصف) من
            طرف الإدارة قبل النشر. يُحظر نشر منتجات مخالفة أو صور مضللة أو ادعاءات
            صحية أو شهادات جودة غير موثّقة.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">4. الإلغاء والإرجاع والتسوية المالية</h2>
          <p>
            <strong>مطلوب حسمه قانونياً قبل التفعيل التجاري الكامل:</strong>{" "}
            سياسة الإلغاء والإرجاع والاستبدال، وضوابط الفوترة، وآلية تسوية مستحقات
            البائعين والعمولات بعد حسم الشكل القانوني الرسمي.
          </p>
        </section>
      </article>
    </div>
  );
}
