"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CustomerOrdersList } from "@/components/CustomerOrdersList";
import { useLocale } from "@/modules/i18n/locale-context";

export function OrdersPageView() {
  const { dir, t } = useLocale();
  const BackArrow = dir === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <BackArrow className="h-4 w-4" />
        <span>{t.orders.backHome}</span>
      </Link>

      <div className="mt-6 space-y-2">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {t.orders.title}
        </h1>
        <p className="text-sm text-ink-muted">{t.orders.subtitle}</p>
      </div>

      <div className="mt-8">
        <CustomerOrdersList />
      </div>
    </div>
  );
}
