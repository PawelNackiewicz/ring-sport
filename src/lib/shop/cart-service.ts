import "server-only";

/* -------------------------------------------------------------------------- */
/*  Cart service                                                              */
/*                                                                            */
/*  Sits between the route handlers and the repositories. Owns three things   */
/*  the repositories deliberately do not know about:                          */
/*    - which cart the current request belongs to (cookie or account),        */
/*    - re-validation against the live catalog on every read,                 */
/*    - the guest→account merge performed on login.                           */
/* -------------------------------------------------------------------------- */

import {
  COOKIE,
  readCookie,
  setCartCookie,
  setCartCountCookie,
} from "@/lib/auth/cookies";
import { cartsRepo } from "@/lib/db/repositories/carts";
import { productsRepo } from "@/lib/db/repositories/products";
import type {
  Cart,
  CartItem,
  CartLineView,
  CartView,
  Product,
} from "@/lib/db/types";
import { MAX_LINE_QUANTITY } from "@/lib/validation/cart";

import { summarizeLines } from "./cart-summary";

/* -------------------------------------------------------------------------- */
/*  Resolving the current cart                                                */
/* -------------------------------------------------------------------------- */

/**
 * The cart for this request, without creating one.
 * A signed-in user's account cart always wins over whatever the cookie says —
 * the cookie is only authoritative for guests.
 */
export async function loadCart(userId: string | null): Promise<Cart | null> {
  if (userId) {
    const accountCart = await cartsRepo.findByUserId(userId);
    if (accountCart) return accountCart;
  }

  const cartId = await readCookie(COOKIE.cart);
  if (!cartId) return null;

  const cart = await cartsRepo.findById(cartId);
  if (!cart) return null;

  // A cookie pointing at somebody else's account cart is ignored.
  if (cart.userId && cart.userId !== userId) return null;

  return cart;
}

/**
 * The cart for this request, creating and cookie-ing one when needed.
 * Only safe in a Route Handler or Server Function — it writes a cookie.
 */
export async function requireCart(userId: string | null): Promise<Cart> {
  const existing = await loadCart(userId);
  if (existing) {
    // Keep the cookie pointing at the account cart after a login.
    await setCartCookie(existing.id);
    return existing;
  }

  const created = await cartsRepo.create(userId);
  await setCartCookie(created.id);
  return created;
}

/* -------------------------------------------------------------------------- */
/*  Re-validation                                                             */
/* -------------------------------------------------------------------------- */

type Revalidated = {
  items: CartItem[];
  warnings: string[];
  /** True when `items` differs from what was stored. */
  changed: boolean;
};

/**
 * Reconcile stored lines with the live catalog: drop products that disappeared
 * or stopped being purchasable, and trim quantities down to the stock on hand.
 */
function revalidate(items: CartItem[], products: Map<string, Product>): Revalidated {
  const kept: CartItem[] = [];
  const warnings: string[] = [];
  let changed = false;

  for (const item of items) {
    // Made-to-order lines have no catalog entry and no stock to check.
    if (item.custom) {
      kept.push(item);
      continue;
    }

    const product = products.get(item.productId);

    if (!product) {
      warnings.push("Jeden z produktów nie jest już dostępny i został usunięty z koszyka.");
      changed = true;
      continue;
    }

    if (product.pricingMode === "quote") {
      warnings.push(
        `„${product.name}" wyceniamy indywidualnie — pozycja została usunięta z koszyka.`,
      );
      changed = true;
      continue;
    }

    if (product.stock <= 0) {
      warnings.push(`„${product.name}" jest chwilowo niedostępny i został usunięty z koszyka.`);
      changed = true;
      continue;
    }

    const capped = Math.min(item.quantity, product.stock, MAX_LINE_QUANTITY);
    if (capped !== item.quantity) {
      warnings.push(
        `Ilość „${product.name}" ograniczyliśmy do ${capped} szt. — tyle mamy w magazynie.`,
      );
      changed = true;
    }

    kept.push(capped === item.quantity ? item : { ...item, quantity: capped });
  }

  return { items: kept, warnings, changed };
}

/* -------------------------------------------------------------------------- */
/*  Read model                                                                */
/* -------------------------------------------------------------------------- */

function lineFromProduct(item: CartItem, product: Product): CartLineView {
  // `price` is non-null here: quote-priced products are dropped in revalidate().
  const unitPrice = product.price ?? 0;
  return {
    id: item.id,
    productId: product.id,
    quantity: item.quantity,
    name: product.name,
    unitPrice,
    lineTotal: unitPrice * item.quantity,
    image: product.images[0],
    sku: product.sku,
    href: `/sklep/${product.slug}`,
    isEstimate: false,
    stock: product.stock,
  };
}

function lineFromCustom(item: CartItem): CartLineView {
  const custom = item.custom!;
  return {
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    name: custom.name,
    variantLabel: custom.variantLabel,
    unitPrice: custom.unitPrice,
    lineTotal: custom.unitPrice * item.quantity,
    // Configured products have no photo — reuse the category plate.
    image:
      item.productId === "custom-bag"
        ? "/products/worki-bokserskie-1.svg"
        : "/products/ringi-bokserskie-1.svg",
    sku: "NA WYMIAR",
    href: custom.href,
    isEstimate: true,
    stock: null,
    configuration: custom.configuration,
  };
}

/**
 * Build the rendered cart, re-validating it first. Corrections are written back
 * to the store, so the fix survives the next request too.
 */
export async function buildCartView(cart: Cart): Promise<CartView> {
  const productIds = cart.items
    .filter((item) => !item.custom)
    .map((item) => item.productId);
  const products = await productsRepo.findManyByIds(productIds);

  const { items, warnings, changed } = revalidate(cart.items, products);
  if (changed) await cartsRepo.replaceItems(cart.id, items);

  const lines = items.map((item) => {
    if (item.custom) return lineFromCustom(item);
    // Present by construction: revalidate() dropped everything unresolved.
    return lineFromProduct(item, products.get(item.productId)!);
  });

  const summary = summarizeLines(lines);

  // Every path that returns a cart goes through here, so this is the one place
  // that has to publish the badge count.
  await setCartCountCookie(summary.itemsCount);

  return { id: cart.id, items: lines, summary, warnings };
}

/* -------------------------------------------------------------------------- */
/*  Guest → account merge                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Fold the guest cart into the account cart on login.
 * Catalog lines with the same product are summed and then clamped to stock;
 * configured lines are always carried over as separate lines. The guest cart is
 * deleted afterwards and the cookie re-pointed at the surviving cart.
 */
export async function mergeGuestCartOnLogin(userId: string): Promise<void> {
  const guestCartId = await readCookie(COOKIE.cart);
  const accountCart = await cartsRepo.findByUserId(userId);

  // No guest cart: nothing to merge, just make sure the cookie is aligned.
  if (!guestCartId) {
    if (accountCart) await setCartCookie(accountCart.id);
    return;
  }

  const guestCart = await cartsRepo.findById(guestCartId);
  if (!guestCart || guestCart.userId === userId) {
    if (accountCart) await setCartCookie(accountCart.id);
    else if (guestCart) await cartsRepo.assignToUser(guestCart.id, userId);
    return;
  }

  // Guest cart belongs to nobody and the user has no cart yet — adopt it.
  if (!accountCart) {
    await cartsRepo.assignToUser(guestCart.id, userId);
    await setCartCookie(guestCart.id);
    return;
  }

  const merged: CartItem[] = [...accountCart.items];

  for (const guestItem of guestCart.items) {
    if (guestItem.custom) {
      merged.push(guestItem);
      continue;
    }

    const existing = merged.find(
      (item) => item.productId === guestItem.productId && !item.custom,
    );

    if (existing) {
      existing.quantity = Math.min(
        existing.quantity + guestItem.quantity,
        MAX_LINE_QUANTITY,
      );
    } else {
      merged.push(guestItem);
    }
  }

  // Quantities are clamped to stock by buildCartView on the next read.
  await cartsRepo.replaceItems(accountCart.id, merged);
  await cartsRepo.delete(guestCart.id);
  await setCartCookie(accountCart.id);
}
