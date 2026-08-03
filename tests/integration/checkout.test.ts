import { describe, expect, it } from "vitest";

import { POST as login } from "@/app/api/auth/login/route";
import { POST as addItem } from "@/app/api/cart/items/route";
import { GET as getCart } from "@/app/api/cart/route";
import { GET as getOrder } from "@/app/api/orders/[id]/route";
import { GET as listOrders, POST as createOrder } from "@/app/api/orders/route";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/db/seed/demo";
import { db } from "@/lib/db/store";
import type { CartView, Order } from "@/lib/db/types";

import { clearCookies, readCookie } from "../setup/cookie-jar";
import { expectData, jsonRequest, readJson } from "../setup/request";

const BAG = "prd_001";
const noContext = {} as never;

const post = (path: string, body?: unknown) => jsonRequest(path, { body, method: "POST" });

const checkoutBody = (overrides: Record<string, unknown> = {}) => ({
  customer: {
    firstName: "Marek",
    lastName: "Nowak",
    email: "marek@example.com",
    phone: "601202303",
  },
  shippingAddress: {
    street: "Sportowa 12/4",
    postalCode: "45-064",
    city: "Opole",
    country: "Polska",
  },
  paymentMethod: "card",
  ...overrides,
});

const addToCart = (productId: string, quantity: number) =>
  addItem(post("/api/cart/items", { productId, quantity }), noContext);

const checkout = (body: Record<string, unknown> = checkoutBody()) =>
  createOrder(post("/api/orders", body), noContext);

describe("POST /api/orders", () => {
  it("turns the cart into an order and empties it", async () => {
    await addToCart(BAG, 2);
    const order = await expectData<Order>(await checkout());

    expect(order.items).toHaveLength(1);
    expect(order.items[0]).toMatchObject({ productId: BAG, quantity: 2 });
    expect(order.subtotal).toBe(69_800);

    const cart = await expectData<CartView>(await getCart(jsonRequest("/api/cart"), noContext));
    expect(cart.items).toEqual([]);
  });

  it("numbers the order RS-<rok>-<6 cyfr>", async () => {
    await addToCart(BAG, 1);
    const order = await expectData<Order>(await checkout());

    expect(order.number).toMatch(/^RS-\d{4}-\d{6}$/);
  });

  it("takes the units out of stock", async () => {
    const before = db.products.find((p) => p.id === BAG)!.stock;
    await addToCart(BAG, 2);
    await checkout();

    expect(db.products.find((p) => p.id === BAG)!.stock).toBe(before - 2);
  });

  it("clears the browser-readable cart count", async () => {
    await addToCart(BAG, 2);
    await checkout();

    expect(readCookie("rs_cart_count")).toBeUndefined();
  });

  /** Payment is mocked: card settles at once, the rest waits. */
  it.each([
    ["card", "paid"],
    ["transfer", "pending"],
    ["cod", "pending"],
  ])("marks a %s order as %s", async (paymentMethod, status) => {
    await addToCart(BAG, 1);
    const order = await expectData<Order>(await checkout(checkoutBody({ paymentMethod })));

    expect(order.status).toBe(status);
  });

  it("copies the shipping address into billing when none is given", async () => {
    await addToCart(BAG, 1);
    const order = await expectData<Order>(await checkout());

    expect(order.billingAddress).toEqual(order.shippingAddress);
  });

  it("keeps a separate billing address", async () => {
    await addToCart(BAG, 1);
    const billingAddress = {
      street: "Fakturowa 1",
      postalCode: "00-001",
      city: "Warszawa",
      country: "Polska",
    };
    const order = await expectData<Order>(await checkout(checkoutBody({ billingAddress })));

    expect(order.billingAddress).toEqual(billingAddress);
  });

  /**
   * Order lines are a snapshot, not a reference — repricing the catalogue must
   * not rewrite what somebody already paid.
   */
  it("freezes name, SKU and price at the moment of purchase", async () => {
    await addToCart(BAG, 1);
    const order = await expectData<Order>(await checkout());

    const product = db.products.find((p) => p.id === BAG)!;
    product.name = "Zupełnie inna nazwa";
    product.price = 999_999;

    const fetched = await expectData<Order>(
      await getOrder(jsonRequest(`/api/orders/${order.id}`), {
        params: Promise.resolve({ id: order.id }),
      }),
    );

    expect(fetched.items[0].name).toBe("Worek bokserski Super 160 x 40 cm 50 kg");
    expect(fetched.items[0].unitPrice).toBe(34_900);
  });

  it("refuses to check out an empty cart", async () => {
    const body = await readJson(await checkout());

    expect(body.status).toBe(400);
    expect(body.error?.code).toBe("CART_EMPTY");
  });

  it("refuses when the cart no longer matches stock, rather than silently trimming", async () => {
    await addToCart(BAG, 5);
    db.products.find((p) => p.id === BAG)!.stock = 2;

    const body = await readJson(await checkout());

    expect(body.status).toBe(409);
    expect(body.error?.code).toBe("INSUFFICIENT_STOCK");
  });

  it("does not touch stock when checkout fails validation", async () => {
    await addToCart(BAG, 1);
    const before = db.products.find((p) => p.id === BAG)!.stock;

    await readJson(await checkout(checkoutBody({ paymentMethod: "bitcoin" })));

    expect(db.products.find((p) => p.id === BAG)!.stock).toBe(before);
  });

  it("validates the customer block", async () => {
    await addToCart(BAG, 1);
    const body = await readJson(
      await checkout(checkoutBody({ customer: { firstName: "", lastName: "", email: "zly", phone: "1" } })),
    );

    expect(body.error?.code).toBe("VALIDATION_ERROR");
    expect(Object.keys(body.error?.fields ?? {})).toContain("customer.email");
  });
});

describe("guest vs account orders", () => {
  it("places a guest order with no user attached", async () => {
    await addToCart(BAG, 1);
    const order = await expectData<Order>(await checkout());

    expect(order.userId).toBeNull();
  });

  it("attaches the order to the signed-in account", async () => {
    await login(post("/api/auth/login", { email: DEMO_EMAIL, password: DEMO_PASSWORD }), noContext);
    await addToCart(BAG, 1);
    const order = await expectData<Order>(await checkout());

    expect(order.userId).toBe("usr_demo");
  });

  it("lists the account's orders newest first", async () => {
    await login(post("/api/auth/login", { email: DEMO_EMAIL, password: DEMO_PASSWORD }), noContext);
    await addToCart(BAG, 1);
    await checkout();

    const orders = await expectData<Order[]>(
      await listOrders(jsonRequest("/api/orders"), noContext),
    );

    expect(orders).toHaveLength(4); // three seeded + the new one
    expect(orders[0].createdAt >= orders[1].createdAt).toBe(true);
  });

  it("401s the order list without a session", async () => {
    const body = await readJson(await listOrders(jsonRequest("/api/orders"), noContext));
    expect(body.status).toBe(401);
  });

  it("keeps an account order private from other visitors", async () => {
    await login(post("/api/auth/login", { email: DEMO_EMAIL, password: DEMO_PASSWORD }), noContext);
    await addToCart(BAG, 1);
    const order = await expectData<Order>(await checkout());

    clearCookies();

    const body = await readJson(
      await getOrder(jsonRequest(`/api/orders/${order.id}`), {
        params: Promise.resolve({ id: order.id }),
      }),
    );

    expect(body.status).toBe(401);
  });

  /**
   * A guest has no account to look the order up in, so the id in the
   * confirmation URL is deliberately the whole credential.
   */
  it("leaves a guest order readable by its id", async () => {
    await addToCart(BAG, 1);
    const order = await expectData<Order>(await checkout());

    clearCookies();

    const fetched = await expectData<Order>(
      await getOrder(jsonRequest(`/api/orders/${order.id}`), {
        params: Promise.resolve({ id: order.id }),
      }),
    );

    expect(fetched.number).toBe(order.number);
  });

  it("404s an unknown order id", async () => {
    const body = await readJson(
      await getOrder(jsonRequest("/api/orders/ord_nie_ma"), {
        params: Promise.resolve({ id: "ord_nie_ma" }),
      }),
    );

    expect(body.status).toBe(404);
  });
});
