import { route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { categoriesRepo } from "@/lib/db/repositories/products";

// GET /api/categories — all categories with their product counts.
export const GET = route(async () => {
  const categories = await categoriesRepo.list();
  return ok(categories);
});
