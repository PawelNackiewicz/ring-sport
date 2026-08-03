import type { NextRequest } from "next/server";

import { apiErrors } from "@/lib/api/errors";
import { parseBody, parseQuery, requireAuth, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { setCartCountCookie } from "@/lib/auth/cookies";
import { getSession } from "@/lib/auth/session";
import { cartsRepo } from "@/lib/db/repositories/carts";
import { ordersRepo } from "@/lib/db/repositories/orders";
import { productsRepo } from "@/lib/db/repositories/products";
import type { Order, OrderItem } from "@/lib/db/types";
import { buildCartView, loadCart } from "@/lib/shop/cart-service";
import { z } from "zod";
import { positiveInt } from "@/lib/validation/common";
import { createOrderSchema } from "@/lib/validation/orders";

const ordersQuerySchema = z.object({
  page: positiveInt(1),
  perPage: positiveInt(10, 50),
});

/**
 * POST /api/orders — checkout.
 *
 * Available to guests as well: the e-mail on the form is what identifies the
 * order. Payment is mocked — `card` settles immediately, `transfer` and `cod`
 * stay `pending`. Nothing is charged and no payment provider is contacted.
 */
export const POST = route(async (request: NextRequest) => {
  const input = await parseBody(request, createOrderSchema);

  const session = await getSession();
  const userId = session?.user.id ?? null;

  const cart = await loadCart(userId);
  if (!cart || cart.items.length === 0) throw apiErrors.cartEmpty();

  // Re-validating first means the customer is charged for what is actually
  // available, and any correction is reported back instead of silently applied.
  const view = await buildCartView(cart);

  if (view.items.length === 0) throw apiErrors.cartEmpty();

  if (view.warnings.length > 0) {
    throw apiErrors.insufficientStock(
      `Zawartość koszyka zmieniła się: ${view.warnings.join(" ")} Sprawdź koszyk i spróbuj ponownie.`,
    );
  }

  const items: OrderItem[] = view.items.map((line) => ({
    productId: line.productId,
    name: line.name,
    variantLabel: line.variantLabel,
    sku: line.sku,
    unitPrice: line.unitPrice,
    quantity: line.quantity,
    lineTotal: line.lineTotal,
    image: line.image,
    isEstimate: line.isEstimate,
    configuration: line.configuration,
  }));

  const status: Order["status"] = input.paymentMethod === "card" ? "paid" : "pending";

  const order = await ordersRepo.create({
    userId,
    status,
    customer: input.customer,
    shippingAddress: input.shippingAddress,
    // Billing defaults to the shipping address when the form omits it.
    billingAddress: input.billingAddress ?? input.shippingAddress,
    paymentMethod: input.paymentMethod,
    items,
    subtotal: view.summary.subtotal,
    shippingCost: view.summary.shippingCost,
    total: view.summary.total,
    hasEstimates: view.summary.hasEstimates,
    notes: input.notes,
  });

  // Made-to-order lines have no stock to take.
  await productsRepo.decrementStock(
    view.items
      .filter((line) => !line.isEstimate)
      .map((line) => ({ productId: line.productId, quantity: line.quantity })),
  );

  await cartsRepo.clear(cart.id);
  await setCartCountCookie(0);

  return ok(order, { status: 201 });
});

// GET /api/orders — the signed-in user's orders, newest first.
export const GET = route(async (request: NextRequest) => {
  const user = await requireAuth();

  const { page, perPage } = parseQuery(
    Object.fromEntries(request.nextUrl.searchParams),
    ordersQuerySchema,
  );

  const result = await ordersRepo.listByUser(user.id, page, perPage);

  return ok(result.items, {
    meta: {
      page: result.page,
      perPage: result.perPage,
      total: result.total,
      totalPages: result.totalPages,
    },
  });
});
