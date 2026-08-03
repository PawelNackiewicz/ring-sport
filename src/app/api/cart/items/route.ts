import type { NextRequest } from "next/server";

import { apiErrors } from "@/lib/api/errors";
import { parseBody, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { getSession } from "@/lib/auth/session";
import { cartsRepo } from "@/lib/db/repositories/carts";
import { productsRepo } from "@/lib/db/repositories/products";
import { buildCartView, requireCart } from "@/lib/shop/cart-service";
import { addCartItemSchema } from "@/lib/validation/cart";

// POST /api/cart/items — add a catalog product, merging into an existing line.
export const POST = route(async (request: NextRequest) => {
  const input = await parseBody(request, addCartItemSchema);

  const product = await productsRepo.findById(input.productId);
  if (!product) throw apiErrors.notFound("Nie znaleziono produktu.");

  // Rings and cages are configured and priced individually — they go through
  // the quote form, never the cart.
  if (product.pricingMode === "quote") throw apiErrors.notPurchasable();

  if (product.stock <= 0) {
    throw apiErrors.insufficientStock(
      `„${product.name}" jest chwilowo niedostępny.`,
    );
  }

  const session = await getSession();
  const cart = await requireCart(session?.user.id ?? null);

  const alreadyInCart =
    cart.items.find((item) => item.productId === product.id && !item.custom)
      ?.quantity ?? 0;

  if (alreadyInCart + input.quantity > product.stock) {
    throw apiErrors.insufficientStock(
      `Mamy tylko ${product.stock} szt. „${product.name}" — nie możemy dodać więcej.`,
    );
  }

  const updated = await cartsRepo.addProduct(
    cart.id,
    product.id,
    input.quantity,
    product.stock,
  );
  if (!updated) throw apiErrors.internal();

  return ok(await buildCartView(updated), { status: 201 });
});
