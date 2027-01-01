"use client";

import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { Category, Product, Store } from "@/modules/catalog/types";
import { useLocale } from "@/modules/i18n/locale-context";
import { CatalogBrowser } from "./CatalogBrowser";

interface HomeViewProps {
  categories: Category[];
  products: Product[];
  stores: Store[];
}

export function HomeView({ categories, products, stores }: HomeViewProps) {
  const { dir, t } = useLocale();
  const ForwardArrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <>
      {/* الواجهة الرئيسية للعملاء والجمهور (Hero) */}
      <section className="relative overflow-hidden border-b border-sand-200 bg-sand-100">
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-clay via-gold to-olive"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 md:py-16">
          <div className="order-2 space-y-5 md:order-1 md:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-clay">
              <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
              <span>{t.home.heroEyebrow}</span>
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
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-clay px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-clay-dark"
              >
                <span>{t.home.browseSamples}</span>
                <ForwardArrow className="h-4 w-4" />
              </a>
            </div>

            <p className="text-xs text-ink-soft">{t.home.heroNote}</p>
          </div>

          <div className="order-1 md:order-2 md:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-soft md:aspect-[5/4]">
              <img
                src="/images/hero-craft.jpg"
                alt={t.home.heroImageAlt}
                className="h-full w-full object-cover object-left"
              />
            </div>
          </div>
        </div>
      </section>

      {/* تصفح المنتجات والبحث (للعملاء فقط) */}
      <CatalogBrowser
        categories={categories}
        products={products}
        stores={stores}
      />

      {/* كيف يعمل الطلب في النسخة الأولى */}
      <section
        id="how-it-works"
        className="border-t border-sand-200 bg-sand-100/70"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {t.home.howTitle}
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">{t.home.howSubtitle}</p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-3 border-t-2 border-clay pt-5">
              <MessageCircle className="h-6 w-6 text-clay" />
              <h3 className="text-lg font-bold text-ink">{t.home.step1Title}</h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                {t.home.step1Body}
              </p>
            </div>

            <div className="space-y-3 border-t-2 border-gold pt-5">
              <ShieldCheck className="h-6 w-6 text-gold-dark" />
              <h3 className="text-lg font-bold text-ink">{t.home.step2Title}</h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                {t.home.step2Body}
              </p>
            </div>

            <div className="space-y-3 border-t-2 border-olive pt-5">
              <Truck className="h-6 w-6 text-olive" />
              <h3 className="text-lg font-bold text-ink">{t.home.step3Title}</h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                {t.home.step3Body}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
