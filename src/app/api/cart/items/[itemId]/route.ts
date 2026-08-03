import type { NextRequest } from "next/server";

import { apiErrors } from "@/lib/api/errors";
import { parseBody, parseParam, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { getSession } from "@/lib/auth/session";
import { cartsRepo } from "@/lib/db/repositories/carts";
import { productsRepo } from "@/lib/db/repositories/products";
import { buildCartView, loadCart } from "@/lib/shop/cart-service";
import type { Cart, CartItem } from "@/lib/db/types";
import { updateCartItemSchema } from "@/lib/validation/cart";

/** Resolve the current cart and the addressed line, or throw 404. */
async function findLine(
  itemId: string,
): Promise<{ cart: Cart; item: CartItem }> {
  const session = await getSession();
  const cart = await loadCart(session?.user.id ?? null);
  if (!cart) throw apiErrors.notFound("Nie znaleziono koszyka.");

  const item = cart.items.find((entry) => entry.id === itemId);
  if (!item) throw apiErrors.notFound("Nie znaleziono pozycji w koszyku.");

  return { cart, item };
}

// PATCH /api/cart/items/[itemId] — set the quantity; `0` removes the line.
export const PATCH = route(
  async (
    request: NextRequest,
    context: RouteContext<"/api/cart/items/[itemId]">,
  ) => {
    const { itemId } = await context.params;
    const input = await parseBody(request, updateCartItemSchema);

    const { cart, item } = await findLine(parseParam(itemId, "itemId"));

    // Made-to-order lines have no stock ceiling; catalog lines do.
    if (input.quantity > 0 && !item.custom) {
      const product = await productsRepo.findById(item.productId);
      if (!product) throw apiErrors.notFound("Nie znaleziono produktu.");

      if (input.quantity > product.stock) {
        throw apiErrors.insufficientStock(
          `Mamy tylko ${product.stock} szt. „${product.name}".`,
        );
      }
    }

    const updated = await cartsRepo.setItemQuantity(cart.id, item.id, input.quantity);
    if (!updated) throw apiErrors.internal();

    return ok(await buildCartView(updated));
  },
);

// DELETE /api/cart/items/[itemId] — remove one line.
export const DELETE = route(
  async (
    _request: NextRequest,
    context: RouteContext<"/api/cart/items/[itemId]">,
  ) => {
    const { itemId } = await context.params;
    const { cart, item } = await findLine(parseParam(itemId, "itemId"));

    const updated = await cartsRepo.removeItem(cart.id, item.id);
    if (!updated) throw apiErrors.internal();

    return ok(await buildCartView(updated));
  },
);
