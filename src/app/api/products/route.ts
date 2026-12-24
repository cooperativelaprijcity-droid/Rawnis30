import { jsonError, jsonOk, jsonValidationError } from "@/lib/api-response";
import { productFilterQuerySchema } from "@/lib/validation";
import { getProducts, getStores } from "@/modules/catalog/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const parsed = productFilterQuerySchema.safeParse({
      search: url.searchParams.get("search") ?? undefined,
      category: url.searchParams.get("category") ?? undefined,
      city: url.searchParams.get("city") ?? undefined,
    });

    if (!parsed.success) {
      return jsonValidationError(parsed.error);
    }

    const { search, category, city } = parsed.data;
    const [products, stores] = await Promise.all([getProducts(), getStores()]);
    const cityByStoreSlug = new Map(stores.map((store) => [store.slug, store.city]));

    const normalizedSearch = search?.toLowerCase() ?? "";
    const normalizedCity = city?.toLowerCase() ?? "";

    const filtered = products.filter((product) => {
      if (category && category !== "all" && product.categorySlug !== category) {
        return false;
      }
      if (normalizedCity) {
        const storeCity = (cityByStoreSlug.get(product.storeSlug) ?? "").toLowerCase();
        if (!storeCity.includes(normalizedCity)) {
          return false;
        }
      }
      if (normalizedSearch) {
        const haystack =
          `${product.title} ${product.shortSubtitle} ${product.originNote}`.toLowerCase();
        if (!haystack.includes(normalizedSearch)) {
          return false;
        }
      }
      return true;
    });

    return jsonOk({ products: filtered, total: filtered.length });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return jsonError("تعذر قراءة المنتجات.", 500, "INTERNAL_ERROR");
  }
}
