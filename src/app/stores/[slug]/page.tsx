import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { getProductsByStore, getStoreBySlug, getStores } from "@/modules/catalog/queries";

export const revalidate = 60;

export async function generateStaticParams() {
  const stores = await getStores();
  return stores.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await getStoreBySlug(slug);
  if (!store) return { title: "المتجر غير موجود" };
  return {
    title: store.name,
    description: `${store.city} · ${store.region} — ${store.craftMethod}`,
  };
}

export default async function StoreProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await getStoreBySlug(slug);
  if (!store) notFound();

  const storeProducts = await getProductsByStore(store.slug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/#cooperatives"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowRight className="h-4 w-4" />
        <span>كل التعاونيات والحرفيين</span>
      </Link>

      <div className="mt-6 rounded-3xl border border-sand-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-olive-light px-3 py-1 text-xs font-medium text-olive">
            {store.kind === "COOPERATIVE" ? "تعاونية" : "حرفي / ورشة"}
          </span>
          {store.isDemo && (
            <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-medium text-ink-muted">
              {store.foundedNote}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold text-ink sm:text-3xl">
          {store.name}
        </h1>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft">
          <MapPin className="h-4 w-4 text-clay" />
          <span>
            {store.city} — {store.region}
          </span>
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-sand-200 pt-6 md:grid-cols-2">
          <div>
            <h2 className="text-sm font-semibold text-ink">قصة المتجر / التعاونية</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {store.story}
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink">طريقة الإنتاج</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {store.craftMethod}
            </p>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-ink">
          المنتجات ({storeProducts.length})
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {storeProducts.map((product) => (
            <ProductCard key={product.id} product={product} store={store} />
          ))}
        </div>
      </section>
    </div>
  );
}
