import { jsonList, jsonServerError } from "@/lib/products/http";
import { getFeaturedProducts } from "@/lib/products/service";

// GET /api/products/featured — products flagged for the homepage.
// This static segment takes precedence over `[slug]`, so "featured"
// is never treated as a product slug.
export async function GET(): Promise<Response> {
  try {
    const data = getFeaturedProducts();
    return jsonList({
      data,
      meta: { total: data.length, page: 1, limit: data.length, totalPages: 1 },
    });
  } catch (error) {
    console.error("GET /api/products/featured failed:", error);
    return jsonServerError();
  }
}
