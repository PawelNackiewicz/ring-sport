import type { NextRequest } from "next/server";
import { jsonError, jsonList, jsonServerError } from "@/lib/products/http";
import { parseProductQuery, queryProducts } from "@/lib/products/service";

// GET /api/products — list with filtering, sorting and pagination.
export async function GET(request: NextRequest): Promise<Response> {
  try {
    const parsed = parseProductQuery(request.nextUrl.searchParams);
    if (!parsed.ok) {
      return jsonError(parsed.error, 400);
    }
    return jsonList(queryProducts(parsed.value));
  } catch (error) {
    console.error("GET /api/products failed:", error);
    return jsonServerError();
  }
}
