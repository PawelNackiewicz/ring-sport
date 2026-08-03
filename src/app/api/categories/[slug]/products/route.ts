import type { NextRequest } from "next/server";

import { apiErrors } from "@/lib/api/errors";
import { parseParam, parseQuery, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { categoriesRepo, productsRepo } from "@/lib/db/repositories/products";
import { productQueryInput, productQuerySchema } from "@/lib/validation/catalog";

// GET /api/categories/[slug]/products — products within one category.
// Accepts the same query params as /api/products; the category comes from the
// path and overrides any `category` in the query string.
export const GET = route(
  async (
    request: NextRequest,
    context: RouteContext<"/api/categories/[slug]/products">,
  ) => {
    const { slug } = await context.params;
    const categorySlug = parseParam(slug, "slug");

    const category = await categoriesRepo.findBySlug(categorySlug);
    if (!category) throw apiErrors.notFound("Nie znaleziono kategorii.");

    const query = parseQuery(
      productQueryInput(request.nextUrl.searchParams),
      productQuerySchema,
    );

    const page = await productsRepo.search({ ...query, category: categorySlug });

    return ok(page.items, {
      meta: {
        page: page.page,
        perPage: page.perPage,
        total: page.total,
        totalPages: page.totalPages,
      },
    });
  },
);
