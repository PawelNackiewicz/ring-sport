import type { NextRequest } from "next/server";

import { parseQuery, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { productsRepo } from "@/lib/db/repositories/products";
import { productQueryInput, productQuerySchema } from "@/lib/validation/catalog";

// GET /api/products — filtering, sorting and pagination.
export const GET = route(async (request: NextRequest) => {
  const query = parseQuery(
    productQueryInput(request.nextUrl.searchParams),
    productQuerySchema,
  );

  const page = await productsRepo.search(query);

  return ok(page.items, {
    meta: {
      page: page.page,
      perPage: page.perPage,
      total: page.total,
      totalPages: page.totalPages,
    },
  });
});
