import { jsonError, jsonNotFound, jsonOk } from "@/lib/api-response";
import { getProductBySlug, getStoreBySlug } from "@/modules/catalog/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const product = await getProductBySlug(slug);
    if (!product) {
      return jsonNotFound("المنتج غير موجود.");
    }

    const store = await getStoreBySlug(product.storeSlug);
    return jsonOk({ product, store: store ?? null });
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return jsonError("تعذر قراءة تفاصيل المنتج.", 500, "INTERNAL_ERROR");
  }
}
