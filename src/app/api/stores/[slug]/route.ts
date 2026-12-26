import { jsonError, jsonNotFound, jsonOk } from "@/lib/api-response";
import { getProductsByStore, getStoreBySlug } from "@/modules/catalog/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const store = await getStoreBySlug(slug);
    if (!store) {
      return jsonNotFound("المتجر أو التعاونية غير موجودة.");
    }

    const products = await getProductsByStore(store.slug);
    return jsonOk({ store, products });
  } catch (error) {
    console.error("GET /api/stores/[slug] error:", error);
    return jsonError("تعذر قراءة بيانات المتجر.", 500, "INTERNAL_ERROR");
  }
}
