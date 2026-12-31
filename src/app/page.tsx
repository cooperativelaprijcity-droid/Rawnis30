import { HomeView } from "@/components/HomeView";
import { getCategories, getProducts, getStores } from "@/modules/catalog/queries";

export const revalidate = 60;

export default async function HomePage() {
  const [categories, products, stores] = await Promise.all([
    getCategories(),
    getProducts(),
    getStores(),
  ]);

  return (
    <HomeView categories={categories} products={products} stores={stores} />
  );
}
