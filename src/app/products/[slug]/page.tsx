import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/ProductDetailView";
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
  return <ProductDetailView product={product} store={store ?? undefined} />;
}
