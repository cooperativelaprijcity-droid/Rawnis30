import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin, MessageCircle, Store as StoreIcon } from "lucide-react";
import { AddToCartButton } from "@/components/AddToCartButton";
import { buildWhatsAppShareUrl, formatMad } from "@/lib/format";
import { getProductBySlug, getProducts, getStoreBySlug } from "@/modules/catalog/queries";

export const revalidate = 60;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "المنتج غير موجود" };
  return {
    title: product.title,
    description: `${product.shortSubtitle} — ${product.originNote}`,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const store = await getStoreBySlug(product.storeSlug);
  const shareUrl = buildWhatsAppShareUrl(
    `مرحباً، أود الاستفسار عن منتج "${product.title}" (${formatMad(product.priceMad)}) على منصة Rawnis30.`
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowRight className="h-4 w-4" />
        <span>العودة إلى السوق</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12">
        {/* صورة المنتج */}
        <div className="md:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-sand-200 bg-white">
            <img
              src={product.imageUrl}
              alt={product.imageAlt}
              className="h-full w-full object-cover"
            />
            {product.isDemo && (
              <span className="absolute start-4 top-4 rounded-full bg-sand-50/90 px-3 py-1 text-xs font-medium text-ink-muted backdrop-blur-sm">
                نموذج عرض تجريبي
              </span>
            )}
          </div>
        </div>

        {/* تفاصيل المنتج */}
        <div className="flex flex-col justify-center space-y-5 md:col-span-6">
          <div className="flex items-center gap-1.5 text-sm text-ink-soft">
            <MapPin className="h-4 w-4 text-clay" />
            <span>{product.originNote}</span>
          </div>

          <div>
            <h1 className="text-2xl font-bold leading-snug text-ink sm:text-3xl">
              {product.title}
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">{product.shortSubtitle}</p>
          </div>

          <div className="flex items-baseline gap-3 border-y border-sand-200 py-4">
            <span className="text-3xl font-bold text-ink">
              {formatMad(product.priceMad)}
            </span>
            <span className="text-sm text-ink-soft">/ {product.unitLabel}</span>
            <span className="ms-auto rounded-full bg-olive-light px-3 py-1 text-xs font-medium text-olive">
              متوفر تجريبياً: {product.stock}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-ink-muted">
            {product.description}
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <AddToCartButton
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

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-sand-300 bg-white px-6 text-sm font-semibold text-ink transition-colors hover:bg-sand-100"
            >
              <MessageCircle className="h-4 w-4 text-olive" />
              <span>مشاركة عبر واتساب</span>
            </a>
          </div>

          {store && (
            <Link
              href={`/stores/${store.slug}`}
              className="mt-4 flex items-start gap-3 rounded-2xl border border-sand-200 bg-sand-100/60 p-4 transition-colors hover:border-clay"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-clay">
                <StoreIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink-soft">
                  {store.kind === "COOPERATIVE" ? "تعاونية" : "حرفي / ورشة"}
                </p>
                <p className="text-sm font-bold text-ink">{store.name}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{store.craftMethod}</p>
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
