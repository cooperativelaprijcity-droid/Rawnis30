import Link from "next/link";
import { MapPin } from "lucide-react";
import { formatMad } from "@/lib/format";
import type { Product, Store } from "@/modules/catalog/types";
import { AddToCartButton } from "./AddToCartButton";

interface ProductCardProps {
  product: Product;
  store?: Store;
}

export function ProductCard({ product, store }: ProductCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white transition-all duration-300 hover:border-sand-300 hover:shadow-soft">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-sand-100"
      >
        <img
          src={product.imageUrl}
          alt={product.imageAlt}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          loading="lazy"
        />
        {product.isDemo && (
          <span className="absolute start-3 top-3 rounded-full bg-sand-50/90 px-2.5 py-1 text-[11px] font-medium text-ink-muted backdrop-blur-sm">
            نموذج عرض
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-1 text-xs text-ink-soft">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-clay/80" />
          <span className="truncate">{store?.city ?? product.originNote}</span>
        </div>

        <Link href={`/products/${product.slug}`} className="block">
          <h3 className="text-base font-semibold leading-snug text-ink transition-colors group-hover:text-clay">
            {product.title}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
          {product.shortSubtitle}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-sand-100 pt-3.5">
          <div>
            <p className="text-base font-bold text-ink">{formatMad(product.priceMad)}</p>
            <p className="text-[11px] text-ink-soft">{product.unitLabel}</p>
          </div>
          <AddToCartButton
            variant="compact"
            item={{
              productId: product.id,
              slug: product.slug,
              title: product.title,
              imageUrl: product.imageUrl,
              priceMad: product.priceMad,
              unitLabel: product.unitLabel,
              storeName: store?.name ?? "Rawnis30",
            }}
          />
        </div>
      </div>
    </article>
  );
}
