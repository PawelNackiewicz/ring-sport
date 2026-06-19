import type { NextRequest } from "next/server";
import { jsonError, jsonList, jsonServerError } from "@/lib/products/http";
import {
  getCategoryBySlug,
  parseProductQuery,
  queryProducts,
} from "@/lib/products/service";

// GET /api/categories/[slug]/products — products within a category.
// Honours the same sort/featured/pagination query params as /api/products;
// the category filter is taken from the path, not the query string.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  try {
    const { slug } = await params;

    if (!getCategoryBySlug(slug)) {
      return jsonError("Category not found", 404);
    }

    const parsed = parseProductQuery(request.nextUrl.searchParams);
    if (!parsed.ok) {
      return jsonError(parsed.error, 400);
    }

    return jsonList(queryProducts({ ...parsed.value, category: slug }));
  } catch (error) {
    console.error("GET /api/categories/[slug]/products failed:", error);
    return jsonServerError();
  }
}
