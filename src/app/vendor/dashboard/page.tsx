import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VendorDashboard } from "@/components/VendorDashboard";

export const metadata = {
  title: "لوحة البائع",
  description:
    "إدارة متجر التعاونية أو الحرفي، المنتجات، المخزون، وطلبات الدفع عند الاستلام (COD) من الهاتف.",
};

export default function VendorDashboardPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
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
          className="inline-flex min-h-[40px] items-center rounded-full border border-sand-200 bg-white px-4 text-xs font-semibold text-ink transition-colors hover:border-clay hover:text-clay"
        >
          صفحة الانضمام كبائع
        </Link>
      </div>

      <div className="mt-6 space-y-2">
        <p className="text-xs font-semibold text-clay">Rawnis30 — لوحة البائع</p>
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          إدارة المتجر والمنتجات وطلبات <span dir="ltr">COD</span>
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          يمكنك متابعة حالة اعتماد متجرك، إضافة منتجات جديدة للمراجعة، تحديث
          المخزون بسرعة من الهاتف، وتجهيز الطلبات المؤكدة.
        </p>
      </div>

      <div className="mt-8">
        <VendorDashboard />
      </div>
    </div>
  );
}
