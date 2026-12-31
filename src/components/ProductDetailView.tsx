"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  MessageCircle,
  Store as StoreIcon,
} from "lucide-react";
import { AddToCartButton } from "@/components/AddToCartButton";
import { buildWhatsAppShareUrl, formatMad } from "@/lib/format";
import type { Product, Store } from "@/modules/catalog/types";
import { useLocale } from "@/modules/i18n/locale-context";
import { localizeProduct, localizeStore } from "@/modules/i18n/sample-catalog-fr";

interface ProductDetailViewProps {
  product: Product;
  store?: Store;
}

export function ProductDetailView({ product, store }: ProductDetailViewProps) {
  const { locale, dir, t } = useLocale();
  const displayProduct = localizeProduct(product, locale);
  const displayStore = store ? localizeStore(store, locale) : undefined;
  const BackArrow = dir === "rtl" ? ArrowRight : ArrowLeft;

  const formattedPrice = formatMad(displayProduct.priceMad, locale);
  const shareUrl = buildWhatsAppShareUrl(
    t.product.whatsappInquiry(displayProduct.title, formattedPrice)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <BackArrow className="h-4 w-4" />
        <span>{t.product.backToMarket}</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12">
        {/* صورة المنتج */}
        <div className="md:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-sand-200 bg-white">
            <img
              src={displayProduct.imageUrl}
              alt={displayProduct.imageAlt}
              className="h-full w-full object-cover"
            />
            {displayProduct.isDemo && (
              <span className="absolute start-4 top-4 rounded-full bg-sand-50/90 px-3 py-1 text-xs font-medium text-ink-muted backdrop-blur-sm">
                {t.product.demoDetailBadge}
              </span>
            )}
          </div>
        </div>

        {/* تفاصيل المنتج */}
        <div className="flex flex-col justify-center space-y-5 md:col-span-6">
          <div className="flex items-center gap-1.5 text-sm text-ink-soft">
            <MapPin className="h-4 w-4 text-clay" />
            <span>{displayProduct.originNote}</span>
          </div>

          <div>
            <h1 className="text-2xl font-bold leading-snug text-ink sm:text-3xl">
              {displayProduct.title}
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              {displayProduct.shortSubtitle}
            </p>
          </div>

          <div className="flex items-baseline gap-3 border-y border-sand-200 py-4">
            <span className="text-3xl font-bold text-ink">{formattedPrice}</span>
            <span className="text-sm text-ink-soft">
              / {displayProduct.unitLabel}
            </span>
            <span className="ms-auto rounded-full bg-olive-light px-3 py-1 text-xs font-medium text-olive">
              {t.product.demoStock(displayProduct.stock)}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-ink-muted">
            {displayProduct.description}
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <AddToCartButton
              item={{
                productId: displayProduct.id,
                slug: displayProduct.slug,
                title: displayProduct.title,
                imageUrl: displayProduct.imageUrl,
                priceMad: displayProduct.priceMad,
                unitLabel: displayProduct.unitLabel,
                storeName: displayStore?.name ?? "Rawnis30",
              }}
            />

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-sand-300 bg-white px-6 text-sm font-semibold text-ink transition-colors hover:bg-sand-100"
            >
              <MessageCircle className="h-4 w-4 text-olive" />
              <span>{t.product.shareWhatsApp}</span>
            </a>
          </div>

          {displayStore && (
            <Link
              href={`/stores/${displayStore.slug}`}
              className="mt-4 flex items-start gap-3 rounded-2xl border border-sand-200 bg-sand-100/60 p-4 transition-colors hover:border-clay"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-clay">
                <StoreIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink-soft">
                  {displayStore.kind === "COOPERATIVE"
                    ? t.product.kindCooperative
                    : t.product.kindArtisan}
                </p>
                <p className="text-sm font-bold text-ink">{displayStore.name}</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {displayStore.craftMethod}
                </p>
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
