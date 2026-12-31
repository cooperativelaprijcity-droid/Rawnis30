"use client";

import Link from "next/link";
import { useLocale } from "@/modules/i18n/locale-context";

export function Footer() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-sand-200 bg-sand-100/70">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-2.5">
            <p className="text-lg font-bold tracking-tight text-ink" dir="ltr">
              Rawnis30
            </p>
            <p className="text-sm leading-relaxed text-ink-muted">
              {t.footer.description}
            </p>
            <p className="inline-block rounded-lg border border-sand-200 bg-sand-50 px-3 py-1.5 text-xs text-ink-soft">
              {t.footer.mvpBadge}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:gap-12">
            <div className="space-y-3">
              <h3 className="font-semibold text-ink">{t.footer.browseTitle}</h3>
              <ul className="space-y-2 text-ink-muted">
                <li>
                  <Link href="/#catalog" className="hover:text-ink">
                    {t.footer.products}
                  </Link>
                </li>
                <li>
                  <Link href="/#cooperatives" className="hover:text-ink">
                    {t.footer.cooperatives}
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-ink">
                    {t.footer.cart}
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className="hover:text-ink">
                    {t.footer.trackOrders}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-ink">{t.footer.vendorsTitle}</h3>
              <ul className="space-y-2 text-ink-muted">
                <li>
                  <Link href="/vendor" className="hover:text-ink">
                    {t.footer.registerVendor}
                  </Link>
                </li>
                <li>
                  <Link href="/vendor/dashboard" className="hover:text-ink">
                    {t.footer.vendorDashboard}
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-ink">
                    {t.footer.adminDashboard}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-sand-200/80 pt-6 text-xs text-ink-soft sm:flex-row sm:items-center">
          <p>{t.footer.copyright(new Date().getFullYear())}</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-ink hover:underline">
              {t.footer.privacyDraft}
            </Link>
            <Link href="/terms" className="hover:text-ink hover:underline">
              {t.footer.termsDraft}
            </Link>
            <span>{t.footer.dirBadge}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
