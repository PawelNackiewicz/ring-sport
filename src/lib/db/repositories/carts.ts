import "server-only";

/* -------------------------------------------------------------------------- */
/*  Carts repository                                                          */
/*                                                                            */
/*  A cart is addressed by its id, which is exactly what the `rs_cart` cookie */
/*  holds. Logged-in users additionally have their cart tagged with `userId`,  */
/*  which is what makes the guest→account merge on login possible.            */
/*                                                                            */
/*  Stock is NOT enforced here — the repository stores what it is told. Stock  */
/*  clamping happens in `lib/shop/cart-service.ts`, which can see the catalog. */
/* -------------------------------------------------------------------------- */

import { clone, db, nowIso } from "../store";
import type { Cart, CartItem, CustomLine } from "../types";

function touch(cart: Cart): Cart {
  cart.updatedAt = nowIso();
  return cart;
}

export const cartsRepo = {
  async findById(cartId: string): Promise<Cart | null> {
    const cart = db.carts.get(cartId);
    return cart ? clone(cart) : null;
  },

  async findByUserId(userId: string): Promise<Cart | null> {
    for (const cart of db.carts.values()) {
      if (cart.userId === userId) return clone(cart);
    }
    return null;
  },

  async create(userId: string | null): Promise<Cart> {
    const cart: Cart = {
      id: crypto.randomUUID(),
      userId,
      items: [],
      updatedAt: nowIso(),
    };
    db.carts.set(cart.id, cart);
    return clone(cart);
  },

  /** Bind a guest cart to an account (used when no account cart exists yet). */
  async assignToUser(cartId: string, userId: string): Promise<Cart | null> {
    const cart = db.carts.get(cartId);
    if (!cart) return null;
    cart.userId = userId;
    return clone(touch(cart));
  },

  /**
   * Add a catalog product, merging into an existing line when one is present.
   * `maxQuantity` caps the merged result at the available stock.
   */
  async addProduct(
    cartId: string,
    productId: string,
    quantity: number,
    maxQuantity: number,
  ): Promise<Cart | null> {
    const cart = db.carts.get(cartId);
    if (!cart) return null;

    const existing = cart.items.find(
      (item) => item.productId === productId && !item.custom,
    );

    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, maxQuantity);
    } else {
      cart.items.push({
        id: crypto.randomUUID(),
        productId,
        quantity: Math.min(quantity, maxQuantity),
        addedAt: nowIso(),
      });
    }

    return clone(touch(cart));
  },

  /**
   * Add a made-to-order line from a configurator. These never merge: two rings
   * with different specifications are two different products.
   */
  async addCustom(
    cartId: string,
    productId: string,
    quantity: number,
    custom: CustomLine,
  ): Promise<Cart | null> {
    const cart = db.carts.get(cartId);
    if (!cart) return null;

    cart.items.push({
      id: crypto.randomUUID(),
      productId,
      quantity,
      addedAt: nowIso(),
      custom,
    });

    return clone(touch(cart));
  },

  /** Set a line quantity. `0` (or less) removes the line. */
  async setItemQuantity(
    cartId: string,
    itemId: string,
    quantity: number,
  ): Promise<Cart | null> {
    const cart = db.carts.get(cartId);
    if (!cart) return null;

    if (quantity <= 0) {
      cart.items = cart.items.filter((item) => item.id !== itemId);
    } else {
      const item = cart.items.find((entry) => entry.id === itemId);
      if (!item) return null;
      item.quantity = quantity;
    }

    return clone(touch(cart));
  },

  async removeItem(cartId: string, itemId: string): Promise<Cart | null> {
    const cart = db.carts.get(cartId);
    if (!cart) return null;

    const before = cart.items.length;
    cart.items = cart.items.filter((item) => item.id !== itemId);
    if (cart.items.length === before) return null;

    return clone(touch(cart));
  },

  async clear(cartId: string): Promise<Cart | null> {
    const cart = db.carts.get(cartId);
    if (!cart) return null;
    cart.items = [];
    return clone(touch(cart));
  },

  /**
   * Persist a whole item list — used by the merge on login and by the cart
   * service after re-validating quantities against stock.
   */
  async replaceItems(cartId: string, items: CartItem[]): Promise<Cart | null> {
    const cart = db.carts.get(cartId);
    if (!cart) return null;
    cart.items = clone(items);
    return clone(touch(cart));
  },

  async delete(cartId: string): Promise<void> {
    db.carts.delete(cartId);
  },
};
