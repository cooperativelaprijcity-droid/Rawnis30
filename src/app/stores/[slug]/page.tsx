import { notFound } from "next/navigation";
import { StoreProfileView } from "@/components/StoreProfileView";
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
  return <StoreProfileView store={store} products={storeProducts} />;
}
