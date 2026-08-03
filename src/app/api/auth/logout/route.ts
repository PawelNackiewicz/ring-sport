import { route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { clearCartCookie, clearSessionCookies } from "@/lib/auth/cookies";

// POST /api/auth/logout — drop the session cookies.
export const POST = route(async () => {
  await clearSessionCookies();
  // The cart cookie points at the account cart, which a guest may not read.
  // Clearing it means the next add-to-cart starts a clean guest cart.
  await clearCartCookie();

  return ok({ success: true });
});
