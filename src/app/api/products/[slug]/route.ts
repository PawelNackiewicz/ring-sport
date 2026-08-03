import type { NextRequest } from "next/server";

import { apiErrors } from "@/lib/api/errors";
import { parseParam, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { productsRepo } from "@/lib/db/repositories/products";

/** Number of same-category suggestions returned alongside the product. */
const RELATED_COUNT = 4;

// GET /api/products/[slug] — one product plus related items.
export const GET = route(
  async (_request: NextRequest, context: RouteContext<"/api/products/[slug]">) => {
    const { slug } = await context.params;

    const product = await productsRepo.findBySlug(parseParam(slug, "slug"));
    if (!product) throw apiErrors.notFound("Nie znaleziono produktu.");

    const related = await productsRepo.findRelated(product, RELATED_COUNT);

    return ok({ product, related });
  },
);
