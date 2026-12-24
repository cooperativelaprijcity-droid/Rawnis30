import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata = {
  title: "لوحة الإدارة (نسخة أولى تجريبية)",
  description:
    "نسخة أولى تجريبية لمراجعة طلبات انضمام التعاونيات والحرفيين وقائمة التحقق الميدانية في Rawnis30.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة إلى الرئيسية</span>
        </Link>

        <Link
          href="/vendor"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-4 text-xs font-semibold text-ink transition-colors hover:border-clay hover:text-clay"
        >
          <Store className="h-4 w-4 text-clay" />
          <span>نموذج انضمام بائع</span>
        </Link>
      </div>

      <div className="mt-6 mb-8 space-y-2.5">
        <p className="text-xs font-semibold text-clay">
          لوحة الإدارة — المرحلة 1 (معاينة محلية)
        </p>
        <h1 className="text-3xl font-bold leading-snug text-ink sm:text-4xl">
          مراجعة طلبات التعاونيات وقائمة التحقق الميدانية
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          تسمح لك هذه الواجهة بتجربة مراجعة طلبات انضمام البائعين، التحقق من
          الشروط الميدانية قبل النشر، وتوثيق قراراتك في سجل العمليات.
        </p>
      </div>

      <AdminDashboard />
    </div>
  );
}
