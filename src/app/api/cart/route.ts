import { route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { getSession } from "@/lib/auth/session";
import { cartsRepo } from "@/lib/db/repositories/carts";
import { buildCartView, loadCart } from "@/lib/shop/cart-service";
import { EMPTY_CART } from "@/lib/shop/cart-summary";
import { setCartCountCookie } from "@/lib/auth/cookies";

// GET /api/cart — the cart with resolved products, summary and warnings.
// Reading re-validates: gone products are dropped and quantities are clamped
// to the stock on hand, with a Polish notice per correction in `warnings`.
export const GET = route(async () => {
  const session = await getSession();
  const cart = await loadCart(session?.user.id ?? null);

  // No cart yet — answer with an empty one instead of creating it, so a plain
  // page view never starts a cart. A leftover badge count is cleared here.
  if (!cart) {
    await setCartCountCookie(0);
    return ok(EMPTY_CART);
  }

  return ok(await buildCartView(cart));
});

// DELETE /api/cart — remove every line.
export const DELETE = route(async () => {
  const session = await getSession();
  const cart = await loadCart(session?.user.id ?? null);

  if (!cart) {
    await setCartCountCookie(0);
    return ok(EMPTY_CART);
  }

  const cleared = await cartsRepo.clear(cart.id);
  return ok(cleared ? await buildCartView(cleared) : EMPTY_CART);
});
