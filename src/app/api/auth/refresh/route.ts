import { apiErrors } from "@/lib/api/errors";
import { route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { refreshSession } from "@/lib/auth/session";
import { toPublicUser } from "@/lib/db/types";

// POST /api/auth/refresh — exchange the refresh cookie for a new token pair.
export const POST = route(async () => {
  const user = await refreshSession();
  if (!user) {
    throw apiErrors.unauthorized("Sesja wygasła. Zaloguj się ponownie.");
  }
  return ok(toPublicUser(user));
});
