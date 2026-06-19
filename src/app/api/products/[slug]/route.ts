import { jsonError, jsonItem, jsonServerError } from "@/lib/products/http";
import { getProductBySlug } from "@/lib/products/service";

// GET /api/products/[slug] — single product by slug.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  try {
    const { slug } = await params;
    const product = getProductBySlug(slug);
    if (!product) {
      return jsonError("Product not found", 404);
    }
    return jsonItem(product);
  } catch (error) {
    console.error("GET /api/products/[slug] failed:", error);
    return jsonServerError();
  }
}
