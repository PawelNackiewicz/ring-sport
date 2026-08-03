import type { NextRequest } from "next/server";

import { apiErrors } from "@/lib/api/errors";
import { parseBody, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { getSession } from "@/lib/auth/session";
import {
  bagConfigurationToCartLine,
  CUSTOM_BAG_PRODUCT_ID,
} from "@/lib/bag-configurator/to-cart-item";
import {
  configurationToCartLine,
  CUSTOM_RING_PRODUCT_ID,
} from "@/lib/configurator/to-cart-item";
import { cartsRepo } from "@/lib/db/repositories/carts";
import type { CustomLine } from "@/lib/db/types";
import { buildCartView, requireCart } from "@/lib/shop/cart-service";
import {
  addCustomCartItemSchema,
  type AddCustomCartItemInput,
} from "@/lib/validation/configurations";

/**
 * POST /api/cart/custom-items
 *
 * Add a made-to-order line built in one of the configurators. The client posts
 * the configurator state only: the display name, the label, the specification
 * summary and the price estimate are all re-derived here, so a tampered request
 * cannot set its own price.
 *
 * These lines carry an INDICATIVE price. They are flagged `isEstimate` all the
 * way through the cart and the order, and they never touch product stock.
 */
export const POST = route(async (request: NextRequest) => {
  const input = await parseBody(request, addCustomCartItemSchema);

  const { productId, line } = buildLine(input);

  const session = await getSession();
  const cart = await requireCart(session?.user.id ?? null);

  const updated = await cartsRepo.addCustom(cart.id, productId, 1, line);
  if (!updated) throw apiErrors.internal();

  return ok(await buildCartView(updated), { status: 201 });
});

function buildLine(input: AddCustomCartItemInput): {
  productId: string;
  line: CustomLine;
} {
  switch (input.kind) {
    case "custom-ring":
      return {
        productId: CUSTOM_RING_PRODUCT_ID,
        line: configurationToCartLine(input.state),
      };
    case "custom-bag":
      return {
        productId: CUSTOM_BAG_PRODUCT_ID,
        line: bagConfigurationToCartLine(input.state),
      };
  }
}
