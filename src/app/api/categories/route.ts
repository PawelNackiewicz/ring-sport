import { jsonList, jsonServerError } from "@/lib/products/http";
import { listCategories } from "@/lib/products/service";

// GET /api/categories — all categories with product counts.
export async function GET(): Promise<Response> {
  try {
    const data = listCategories();
    return jsonList({
      data,
      meta: { total: data.length, page: 1, limit: data.length, totalPages: 1 },
    });
  } catch (error) {
    console.error("GET /api/categories failed:", error);
    return jsonServerError();
  }
}
