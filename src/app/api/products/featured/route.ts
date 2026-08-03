import { route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { productsRepo } from "@/lib/db/repositories/products";

/** Matches the number of cards the homepage grid renders. */
const FEATURED_LIMIT = 6;

// GET /api/products/featured — products tagged `polecany`.
// This static segment takes precedence over `[slug]`, so "featured" is never
// treated as a product slug.
export const GET = route(async () => {
  const products = await productsRepo.findFeatured(FEATURED_LIMIT);
  return ok(products);
});
