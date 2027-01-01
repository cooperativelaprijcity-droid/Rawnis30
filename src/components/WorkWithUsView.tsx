"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Clock,
  LayoutDashboard,
  Store,
  Users,
} from "lucide-react";
import { useLocale } from "@/modules/i18n/locale-context";

export function WorkWithUsView() {
  const { dir, t } = useLocale();
  const ForwardArrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const BackArrow = dir === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <BackArrow className="h-4 w-4" />
        <span>{t.workWithUs.backHome}</span>
      </Link>

      <div className="mt-6 space-y-3">
        <p className="inline-flex items-center gap-2 text-xs font-semibold text-clay">
          <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
          <span>{t.workWithUs.eyebrow}</span>
        </p>
        <h1 className="text-3xl font-bold leading-snug text-ink sm:text-4xl">
          {t.workWithUs.title}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
          {t.workWithUs.subtitle}
        </p>
      </div>

      {/* مسارات الشراكة والانضمام */}
      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* تعاونية */}
        <article className="flex flex-col justify-between rounded-3xl border border-sand-200 bg-white p-6 shadow-soft transition-colors hover:border-clay/50">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-clay-light text-clay">
                <Users className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-olive-light px-2.5 py-1 text-[11px] font-semibold text-olive">
                {t.workWithUs.statusActiveBadge}
              </span>
            </div>

            <h2 className="text-xl font-bold text-ink">
              {t.workWithUs.coopTitle}
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              {t.workWithUs.coopDesc}
            </p>
          </div>

          <Link
            href="/vendor"
            id="work-with-us-coop-link"
            className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-clay px-5 text-sm font-semibold text-white transition-colors hover:bg-clay-dark"
          >
            <span>{t.workWithUs.coopAction}</span>
            <ForwardArrow className="h-4 w-4" />
          </Link>
        </article>

        {/* حرفي أو منتج مستقل */}
        <article className="flex flex-col justify-between rounded-3xl border border-sand-200 bg-white p-6 shadow-soft transition-colors hover:border-olive/60">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-olive-light text-olive">
                <Store className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-olive-light px-2.5 py-1 text-[11px] font-semibold text-olive">
                {t.workWithUs.statusActiveBadge}
              </span>
            </div>

            <h2 className="text-xl font-bold text-ink">
              {t.workWithUs.artisanTitle}
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              {t.workWithUs.artisanDesc}
            </p>
          </div>

          <Link
            href="/vendor"
            id="work-with-us-artisan-link"
            className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-olive px-5 text-sm font-semibold text-white transition-colors hover:bg-olive-dark"
          >
            <span>{t.workWithUs.artisanAction}</span>
            <ForwardArrow className="h-4 w-4" />
          </Link>
        </article>

        {/* مقدّم خدمة (المرحلة 3 — بدون تعديل قاعدة البيانات في الخيار أ) */}
        <article className="flex flex-col justify-between rounded-3xl border border-dashed border-gold bg-gold-light/40 p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-gold-dark border border-gold/40">
                <Briefcase className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-gold-light px-2.5 py-1 text-[11px] font-semibold text-gold-dark border border-gold/40">
                <Clock className="h-3 w-3" />
                <span>{t.workWithUs.serviceBadge}</span>
              </span>
            </div>

            <h2 className="text-xl font-bold text-ink">
              {t.workWithUs.serviceTitle}
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              {t.workWithUs.serviceDesc}
            </p>
            <p className="text-xs font-medium text-ink">
              {t.workWithUs.serviceExamples}
            </p>
          </div>

          <p className="mt-6 rounded-2xl border border-gold/40 bg-white/80 p-3 text-xs leading-relaxed text-ink-muted">
            {t.workWithUs.serviceNote}
          </p>
        </article>
      </div>

      {/* اختصار سريع لمن يملك حساب بائع مسبقاً */}
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-sand-200 bg-sand-100 p-5 sm:flex-row sm:items-center">
        <p className="text-sm font-medium text-ink">
          {t.workWithUs.vendorDashboardHint}
        </p>
        <Link
          href="/vendor/dashboard"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-sand-300 bg-white px-5 text-sm font-semibold text-ink transition-colors hover:border-clay hover:text-clay"
        >
          <LayoutDashboard className="h-4 w-4 text-clay" />
          <span>{t.workWithUs.vendorDashboardLink}</span>
        </Link>
      </div>
    </div>
  );
}
