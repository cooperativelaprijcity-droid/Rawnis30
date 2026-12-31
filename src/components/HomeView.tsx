"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { Category, Product, Store } from "@/modules/catalog/types";
import { useLocale } from "@/modules/i18n/locale-context";
import { localizeStore } from "@/modules/i18n/sample-catalog-fr";
import { CatalogBrowser } from "./CatalogBrowser";

interface HomeViewProps {
  categories: Category[];
  products: Product[];
  stores: Store[];
}

export function HomeView({ categories, products, stores }: HomeViewProps) {
  const { locale, dir, t } = useLocale();
  const ForwardArrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <>
      {/* الواجهة الرئيسية (Hero) */}
      <section className="relative overflow-hidden border-b border-sand-200 bg-sand-100">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 md:py-16">
          <div className="order-2 space-y-5 md:order-1 md:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-clay">
              {t.home.heroEyebrow}
            </p>

            <h1 className="text-3xl font-bold leading-[1.22] tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {t.home.heroTitle}
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-ink-muted">
              {t.home.heroBodyPrefix ? `${t.home.heroBodyPrefix} ` : ""}
              <span className="font-semibold text-ink" dir="ltr">
                Rawnis30
              </span>{" "}
              {t.home.heroBodySuffix}
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <a
                href="#catalog"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-sand-50 transition-colors hover:bg-clay"
              >
                <span>{t.home.browseSamples}</span>
                <ForwardArrow className="h-4 w-4" />
              </a>
              <Link
                href="/vendor"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-sand-300 bg-white/80 px-6 text-sm font-semibold text-ink transition-colors hover:bg-white"
              >
                {t.home.joinCoop}
              </Link>
            </div>

            <p className="text-xs text-ink-soft">{t.home.heroNote}</p>
          </div>

          <div className="order-1 md:order-2 md:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-sand-200/80 bg-white shadow-soft md:aspect-[5/4]">
              <img
                src="/images/hero-craft.jpg"
                alt={t.home.heroImageAlt}
                className="h-full w-full object-cover object-left"
              />
            </div>
          </div>
        </div>
      </section>

      {/* تصفح المنتجات والبحث */}
      <CatalogBrowser
        categories={categories}
        products={products}
        stores={stores}
      />

      {/* قسم التعاونيات والحرفيين */}
      <section
        id="cooperatives"
        className="border-y border-sand-200 bg-sand-100/60 py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {t.home.coopsTitle}
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                {t.home.coopsSubtitle}
              </p>
            </div>
            <Link
              href="/vendor"
              className="text-sm font-semibold text-clay hover:underline"
            >
              {t.home.submitCoopProfile}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stores.map((rawStore) => {
              const store = localizeStore(rawStore, locale);
              return (
                <Link
                  key={store.slug}
                  href={`/stores/${store.slug}`}
                  className="group flex flex-col rounded-2xl border border-sand-200 bg-white p-5 transition-all hover:border-sand-300 hover:shadow-soft"
                >
                  <span className="w-fit rounded-full bg-olive-light px-2.5 py-0.5 text-[11px] font-medium text-olive">
                    {store.kind === "COOPERATIVE"
                      ? t.home.kindCooperative
                      : t.home.kindArtisan}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-ink transition-colors group-hover:text-clay">
                    {store.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-ink-soft">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {store.city} · {store.region}
                    </span>
                  </p>
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                    {store.story}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* كيف يعمل الطلب في النسخة الأولى */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t.home.howTitle}
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">{t.home.howSubtitle}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="space-y-3 border-t border-sand-300 pt-5">
            <MessageCircle className="h-6 w-6 text-clay" />
            <h3 className="text-lg font-bold text-ink">{t.home.step1Title}</h3>
            <p className="text-sm leading-relaxed text-ink-muted">
              {t.home.step1Body}
            </p>
          </div>

          <div className="space-y-3 border-t border-sand-300 pt-5">
            <ShieldCheck className="h-6 w-6 text-olive" />
            <h3 className="text-lg font-bold text-ink">{t.home.step2Title}</h3>
            <p className="text-sm leading-relaxed text-ink-muted">
              {t.home.step2Body}
            </p>
          </div>

          <div className="space-y-3 border-t border-sand-300 pt-5">
            <Truck className="h-6 w-6 text-ink" />
            <h3 className="text-lg font-bold text-ink">{t.home.step3Title}</h3>
            <p className="text-sm leading-relaxed text-ink-muted">
              {t.home.step3Body}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
