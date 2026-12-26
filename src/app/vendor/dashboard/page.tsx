import Link from "next/link";
import { ArrowRight, PlusCircle } from "lucide-react";
import { VendorDashboard } from "@/components/VendorDashboard";

export const metadata = {
  title: "لوحة البائع — إدارة المنتجات والطلبات",
  description:
    "لوحة إدارة منتجات ومخزون وطلبات التعاونيات والحرفيين المعتمدين في منصة Rawnis30.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function VendorDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/vendor"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowRight className="h-4 w-4" />
          <span>صفحة انضمام البائعين</span>
        </Link>

        <Link
          href="/vendor"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sand-200 bg-white px-4 text-xs font-semibold text-ink transition-colors hover:border-clay hover:text-clay"
        >
          <PlusCircle className="h-4 w-4 text-clay" />
          <span>طلب فتح متجر جديد</span>
        </Link>
      </div>

      <div className="mt-6 mb-8 space-y-2.5">
        <p className="text-xs font-semibold text-clay">
          لوحة البائع — إدارة المتجر من الهاتف
        </p>
        <h1 className="text-3xl font-bold leading-snug text-ink sm:text-4xl">
          المنتجات، المخزون، وطلبات <span dir="ltr">COD</span>
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          عدّل المخزون فوراً من هاتفك، أضف منتجات جديدة للمراجعة، وتابع تجهيز
          وشحن الطلبات الخاصة بمتجرك فقط.
        </p>
      </div>

      <VendorDashboard />
    </div>
  );
}
