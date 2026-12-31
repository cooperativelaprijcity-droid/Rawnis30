"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Search, Store as StoreIcon, X } from "lucide-react";
import type { Category, Product, Store } from "@/modules/catalog/types";
import { useLocale } from "@/modules/i18n/locale-context";
import {
  localizeCategory,
  localizeProduct,
  localizeStore,
} from "@/modules/i18n/sample-catalog-fr";
import { ProductCard } from "./ProductCard";

interface CatalogBrowserProps {
  categories: Category[];
  products: Product[];
  stores: Store[];
}

export function CatalogBrowser({
  categories,
  products,
  stores,
}: CatalogBrowserProps) {
  const { locale, dir, t } = useLocale();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const ForwardArrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  const storeMap = useMemo(() => {
    const map = new Map<string, Store>();
    for (const s of stores) map.set(s.slug, s);
    return map;
  }, [stores]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory =
        selectedCategory === "all" || p.categorySlug === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const store = storeMap.get(p.storeSlug);
      const frProduct = localizeProduct(p, "fr");
      const frStore = store ? localizeStore(store, "fr") : undefined;
      const haystack = [
        p.title,
        p.shortSubtitle,
        p.originNote,
        store?.name ?? "",
        store?.city ?? "",
        frProduct.title,
        frProduct.shortSubtitle,
        frProduct.originNote,
        frStore?.name ?? "",
        frStore?.city ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, selectedCategory, searchQuery, storeMap]);

  return (
    <section id="catalog" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t.catalog.title}
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">{t.catalog.subtitle}</p>
        </div>

        {/* حقل البحث */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.catalog.searchPlaceholder}
            aria-label={t.catalog.searchAria}
            className="min-h-[44px] w-full rounded-full border border-sand-200 bg-white pe-10 ps-10 text-sm text-ink placeholder:text-ink-soft focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={t.catalog.clearSearchAria}
              className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-soft hover:bg-sand-100 hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* شريط التصنيفات المتجاوب */}
      <div
        role="tablist"
        aria-label={t.catalog.categoriesAria}
        className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === "all"}
          onClick={() => setSelectedCategory("all")}
          className={`min-h-[40px] shrink-0 rounded-full px-4 text-sm font-medium transition-colors ${
            selectedCategory === "all"
              ? "bg-ink text-sand-50"
              : "border border-sand-200 bg-white text-ink-muted hover:border-sand-300 hover:text-ink"
          }`}
        >
          {t.catalog.all(products.length)}
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`min-h-[40px] shrink-0 rounded-full px-4 text-sm font-medium transition-colors ${
                active
                  ? "bg-ink text-sand-50"
                  : "border border-sand-200 bg-white text-ink-muted hover:border-sand-300 hover:text-ink"
              }`}
            >
              {localizeCategory(cat, locale)}
            </button>
          );
        })}
      </div>

      {/* شبكة المنتجات */}
      {filteredProducts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-sand-300 bg-sand-100/50 px-6 py-12 text-center">
          <p className="text-base font-medium text-ink">{t.catalog.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-ink px-5 text-sm font-medium text-sand-50 hover:bg-clay"
          >
            {t.catalog.showAll}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              store={storeMap.get(product.storeSlug)}
            />
          ))}

          {/* البطاقة السادسة: دعوة عملية لانضمام أول تعاونيات وحرفيين */}
          <Link
            href="/vendor"
            className="flex min-h-[260px] flex-col justify-between rounded-2xl border border-dashed border-sand-300 bg-sand-100/70 p-6 transition-colors hover:border-clay hover:bg-clay-light/50"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-clay shadow-sm">
              <StoreIcon className="h-5 w-5" />
            </div>

            <div className="my-6 space-y-2">
              <h3 className="text-lg font-bold text-ink">{t.catalog.ctaTitle}</h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                {t.catalog.ctaBody}
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-clay">
              <span>{t.catalog.ctaLink}</span>
              <ForwardArrow className="h-4 w-4" />
            </span>
          </Link>
        </div>
      )}
    </section>
  );
}
