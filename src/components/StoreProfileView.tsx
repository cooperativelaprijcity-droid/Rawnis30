"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import type { Product, Store } from "@/modules/catalog/types";
import { useLocale } from "@/modules/i18n/locale-context";
import { localizeStore } from "@/modules/i18n/sample-catalog-fr";

interface StoreProfileViewProps {
  store: Store;
  products: Product[];
}

export function StoreProfileView({ store, products }: StoreProfileViewProps) {
  const { locale, dir, t } = useLocale();
  const displayStore = localizeStore(store, locale);
  const BackArrow = dir === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/#cooperatives"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <BackArrow className="h-4 w-4" />
        <span>{t.store.backToCoops}</span>
      </Link>

      <div className="mt-6 rounded-3xl border border-sand-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-olive-light px-3 py-1 text-xs font-medium text-olive">
            {displayStore.kind === "COOPERATIVE"
              ? t.store.kindCooperative
              : t.store.kindArtisan}
          </span>
          {displayStore.isDemo && (
            <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-medium text-ink-muted">
              {displayStore.foundedNote}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold text-ink sm:text-3xl">
          {displayStore.name}
        </h1>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft">
          <MapPin className="h-4 w-4 text-clay" />
          <span>
            {displayStore.city} — {displayStore.region}
          </span>
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-sand-200 pt-6 md:grid-cols-2">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              {t.store.storyTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {displayStore.story}
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink">
              {t.store.craftMethodTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {displayStore.craftMethod}
            </p>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-ink">
          {t.store.productsCount(products.length)}
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} store={store} />
          ))}
        </div>
      </section>
    </div>
  );
}
