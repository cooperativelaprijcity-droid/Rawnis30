import { jsonError, jsonOk } from "@/lib/api-response";
import { getCategories } from "@/modules/catalog/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await getCategories();
    return jsonOk({ categories });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return jsonError("تعذر قراءة التصنيفات.", 500, "INTERNAL_ERROR");
  }
}
