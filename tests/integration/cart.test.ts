import { describe, expect, it } from "vitest";

import { POST as addItem } from "@/app/api/cart/items/route";
import {
  DELETE as removeItem,
  PATCH as setQuantity,
} from "@/app/api/cart/items/[itemId]/route";
import { DELETE as clearCart, GET as getCart } from "@/app/api/cart/route";
import { db } from "@/lib/db/store";
import type { CartView } from "@/lib/db/types";
import { SHIPPING } from "@/lib/shop/shipping";

import { readCookie } from "../setup/cookie-jar";
import { expectData, jsonRequest, readJson } from "../setup/request";

/** Seed ids used throughout: a stocked bag and a quote-priced ring. */
const BAG = "prd_001";
const RING = "prd_031";

const itemContext = (itemId: string) => ({ params: Promise.resolve({ itemId }) });

async function addToCart(productId: string, quantity: number) {
  return addItem(jsonRequest("/api/cart/items", { body: { productId, quantity } }), {
    params: Promise.resolve({}),
  } as never);
}

describe("POST /api/cart/items", () => {
  it("adds a product and returns the priced cart", async () => {
    const cart = await expectData<CartView>(await addToCart(BAG, 2));

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0]).toMatchObject({ productId: BAG, quantity: 2 });
    expect(cart.summary.itemsCount).toBe(2);
    expect(cart.summary.subtotal).toBe(69_800);
  });

  it("merges a repeat add into the existing line", async () => {
    await addToCart(BAG, 2);
    const cart = await expectData<CartView>(await addToCart(BAG, 3));

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(5);
  });

  it("refuses a quote-priced product", async () => {
    const body = await readJson(await addToCart(RING, 1));

    expect(body.status).toBe(400);
    expect(body.error?.code).toBe("PRODUCT_NOT_PURCHASABLE");
  });

  it("refuses more units than are in stock", async () => {
    const stock = db.products.find((p) => p.id === BAG)!.stock;
    const body = await readJson(await addToCart(BAG, stock + 1));

    expect(body.status).toBe(409);
    expect(body.error?.code).toBe("INSUFFICIENT_STOCK");
    expect(body.error?.message).toContain(String(stock));
  });

  it("counts what is already in the cart towards the stock limit", async () => {
    const stock = db.products.find((p) => p.id === BAG)!.stock;
    await addToCart(BAG, stock);

    const body = await readJson(await addToCart(BAG, 1));
    expect(body.error?.code).toBe("INSUFFICIENT_STOCK");
  });

  it("404s on an unknown product", async () => {
    const body = await readJson(await addToCart("prd_nie_istnieje", 1));

    expect(body.status).toBe(404);
    expect(body.error?.code).toBe("NOT_FOUND");
  });

  it("rejects a non-positive quantity", async () => {
    const body = await readJson(await addToCart(BAG, 0));
    expect(body.error?.code).toBe("VALIDATION_ERROR");
  });
});

describe("GET /api/cart", () => {
  it("returns an empty cart without creating one", async () => {
    const cart = await expectData<CartView>(await getCart(jsonRequest("/api/cart"), {}));

    expect(cart.items).toEqual([]);
    expect(cart.summary.total).toBe(0);
    expect(readCookie("rs_cart")).toBeUndefined();
  });

  /**
   * The cart is re-validated on every read, so a product that sold out or was
   * withdrawn after being added is corrected rather than silently charged for.
   */
  it("trims a line down to the stock still on hand and says so", async () => {
    await addToCart(BAG, 5);
    db.products.find((p) => p.id === BAG)!.stock = 2;

    const cart = await expectData<CartView>(await getCart(jsonRequest("/api/cart"), {}));

    expect(cart.items[0].quantity).toBe(2);
    expect(cart.warnings).toHaveLength(1);
    expect(cart.warnings[0]).toContain("2 szt.");
  });

  it("drops a product that went out of stock entirely", async () => {
    await addToCart(BAG, 1);
    db.products.find((p) => p.id === BAG)!.stock = 0;

    const cart = await expectData<CartView>(await getCart(jsonRequest("/api/cart"), {}));

    expect(cart.items).toEqual([]);
    expect(cart.warnings[0]).toContain("niedostępny");
  });

  it("drops a product that disappeared from the catalogue", async () => {
    await addToCart(BAG, 1);
    db.products = db.products.filter((p) => p.id !== BAG);

    const cart = await expectData<CartView>(await getCart(jsonRequest("/api/cart"), {}));

    expect(cart.items).toEqual([]);
    expect(cart.warnings[0]).toContain("nie jest już dostępny");
  });

  it("persists the correction, so the warning is not repeated forever", async () => {
    await addToCart(BAG, 5);
    db.products.find((p) => p.id === BAG)!.stock = 2;

    await getCart(jsonRequest("/api/cart"), {});
    const second = await expectData<CartView>(
      await getCart(jsonRequest("/api/cart"), {}),
    );

    expect(second.items[0].quantity).toBe(2);
    expect(second.warnings).toEqual([]);
  });
});

describe("shipping in the cart", () => {
  it("charges the flat rate below the threshold", async () => {
    const cart = await expectData<CartView>(await addToCart(BAG, 1));

    expect(cart.summary.subtotal).toBeLessThan(SHIPPING.freeFrom);
    expect(cart.summary.shippingCost).toBe(SHIPPING.flatRate);
    expect(cart.summary.total).toBe(cart.summary.subtotal + SHIPPING.flatRate);
  });

  it("ships free above the threshold", async () => {
    const cart = await expectData<CartView>(await addToCart(BAG, 2));

    expect(cart.summary.subtotal).toBeGreaterThanOrEqual(SHIPPING.freeFrom);
    expect(cart.summary.shippingCost).toBe(0);
  });
});

describe("PATCH / DELETE /api/cart/items/[itemId]", () => {
  it("changes the quantity", async () => {
    const added = await expectData<CartView>(await addToCart(BAG, 1));
    const itemId = added.items[0].id;

    const cart = await expectData<CartView>(
      await setQuantity(
        jsonRequest(`/api/cart/items/${itemId}`, {
          method: "PATCH",
          body: { quantity: 4 },
        }),
        itemContext(itemId),
      ),
    );

    expect(cart.items[0].quantity).toBe(4);
  });

  it("treats quantity 0 as removal", async () => {
    const added = await expectData<CartView>(await addToCart(BAG, 1));
    const itemId = added.items[0].id;

    const cart = await expectData<CartView>(
      await setQuantity(
        jsonRequest(`/api/cart/items/${itemId}`, {
          method: "PATCH",
          body: { quantity: 0 },
        }),
        itemContext(itemId),
      ),
    );

    expect(cart.items).toEqual([]);
  });

  it("refuses to raise the quantity above stock", async () => {
    const added = await expectData<CartView>(await addToCart(BAG, 1));
    const itemId = added.items[0].id;
    db.products.find((p) => p.id === BAG)!.stock = 3;

    const body = await readJson(
      await setQuantity(
        jsonRequest(`/api/cart/items/${itemId}`, {
          method: "PATCH",
          body: { quantity: 4 },
        }),
        itemContext(itemId),
      ),
    );

    expect(body.error?.code).toBe("INSUFFICIENT_STOCK");
  });

  it("removes a line", async () => {
    const added = await expectData<CartView>(await addToCart(BAG, 1));
    const itemId = added.items[0].id;

    const cart = await expectData<CartView>(
      await removeItem(
        jsonRequest(`/api/cart/items/${itemId}`, { method: "DELETE" }),
        itemContext(itemId),
      ),
    );

    expect(cart.items).toEqual([]);
  });

  it("404s on an unknown line", async () => {
    await addToCart(BAG, 1);
    const body = await readJson(
      await removeItem(
        jsonRequest("/api/cart/items/nie-ma", { method: "DELETE" }),
        itemContext("nie-ma"),
      ),
    );

    expect(body.status).toBe(404);
  });
});

describe("DELETE /api/cart", () => {
  it("empties the cart", async () => {
    await addToCart(BAG, 2);
    const cart = await expectData<CartView>(
      await clearCart(jsonRequest("/api/cart", { method: "DELETE" }), {}),
    );

    expect(cart.items).toEqual([]);
    expect(cart.summary.itemsCount).toBe(0);
  });
});

/**
 * `rs_cart_count` is the only cart cookie the browser may read; the header badge
 * paints from it before `/api/cart` answers.
 */
describe("rs_cart_count cookie", () => {
  it("is readable by the browser and tracks the unit count", async () => {
    await addToCart(BAG, 3);

    const cookie = readCookie("rs_cart_count");
    expect(cookie?.value).toBe("3");
    expect(cookie?.options.httpOnly).toBe(false);
  });

  it("keeps the cart id itself httpOnly", async () => {
    await addToCart(BAG, 1);
    expect(readCookie("rs_cart")?.options.httpOnly).toBe(true);
  });

  it("is dropped when the cart is emptied", async () => {
    await addToCart(BAG, 2);
    await clearCart(jsonRequest("/api/cart", { method: "DELETE" }), {});

    expect(readCookie("rs_cart_count")).toBeUndefined();
  });
});
