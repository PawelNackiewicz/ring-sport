import { requireAuth, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { toPublicUser } from "@/lib/db/types";

// GET /api/auth/me — the signed-in user, or 401.
export const GET = route(async () => {
  const user = await requireAuth();
  return ok(toPublicUser(user));
});
