import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CustomerOrdersList } from "@/components/CustomerOrdersList";

export const metadata = {
  title: "طلباتي",
  description: "متابعة حالة طلبات الدفع عند الاستلام (COD) على منصة Rawnis30.",
};

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowRight className="h-4 w-4" />
        <span>العودة إلى الرئيسية</span>
      </Link>

      <div className="mt-6 space-y-2">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">طلباتي</h1>
        <p className="text-sm text-ink-muted">
          عرض الطلبات المرتبطة بحسابك وحالة تأكيدها وتجهيزها وشحنها.
        </p>
      </div>

      <div className="mt-8">
        <CustomerOrdersList />
      </div>
    </div>
  );
}
