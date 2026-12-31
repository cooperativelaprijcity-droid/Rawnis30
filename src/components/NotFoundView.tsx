"use client";

import Link from "next/link";
import { useLocale } from "@/modules/i18n/locale-context";

export function NotFoundView() {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-sm font-semibold text-clay">404</p>
      <h1 className="mt-2 text-2xl font-bold text-ink">{t.notFound.title}</h1>
      <p className="mt-2 text-sm text-ink-muted">{t.notFound.body}</p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 hover:bg-clay"
      >
        {t.notFound.backHome}
      </Link>
    </div>
  );
}
