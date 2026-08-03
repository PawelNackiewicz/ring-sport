import { describe, expect, it } from "vitest";

import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { POST as register } from "@/app/api/auth/register/route";
import { POST as addItem } from "@/app/api/cart/items/route";
import { GET as getCart } from "@/app/api/cart/route";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/db/seed/demo";
import { db } from "@/lib/db/store";
import type { CartView } from "@/lib/db/types";

import { clearCookies, readCookie } from "../setup/cookie-jar";
import { expectData, jsonRequest } from "../setup/request";

const BAG = "prd_001";
const GLOVES = "prd_009";
const noContext = {} as never;

const post = (path: string, body?: unknown) => jsonRequest(path, { body, method: "POST" });

const addToCart = (productId: string, quantity: number) =>
  addItem(post("/api/cart/items", { productId, quantity }), noContext);

const signIn = () =>
  login(post("/api/auth/login", { email: DEMO_EMAIL, password: DEMO_PASSWORD }), noContext);

const currentCart = async () =>
  expectData<CartView>(await getCart(jsonRequest("/api/cart"), noContext));

const quantityOf = (cart: CartView, productId: string) =>
  cart.items.find((item) => item.productId === productId)?.quantity ?? 0;

describe("guest cart → account cart on login", () => {
  it("carries the guest cart over when the account has none", async () => {
    await addToCart(BAG, 2);
    await signIn();

    expect(quantityOf(await currentCart(), BAG)).toBe(2);
  });

  it("sums quantities when both carts hold the same product", async () => {
    // Build an account cart first.
    await signIn();
    await addToCart(BAG, 1);
    await logout(post("/api/auth/logout"), noContext);
    clearCookies();

    // Now shop as a guest and sign back in.
    await addToCart(BAG, 2);
    await signIn();

    expect(quantityOf(await currentCart(), BAG)).toBe(3);
  });

  it("keeps products that exist in only one of the two carts", async () => {
    await signIn();
    await addToCart(BAG, 1);
    await logout(post("/api/auth/logout"), noContext);
    clearCookies();

    await addToCart(GLOVES, 1);
    await signIn();

    const cart = await currentCart();
    expect(quantityOf(cart, BAG)).toBe(1);
    expect(quantityOf(cart, GLOVES)).toBe(1);
  });

  it("clamps the merged quantity to the stock on hand", async () => {
    db.products.find((p) => p.id === BAG)!.stock = 3;

    await signIn();
    await addToCart(BAG, 3);
    await logout(post("/api/auth/logout"), noContext);
    clearCookies();

    await addToCart(BAG, 3);
    await signIn();

    const cart = await currentCart();
    expect(quantityOf(cart, BAG)).toBe(3);
    expect(cart.warnings.join(" ")).toContain("3 szt.");
  });

  it("leaves exactly one cart behind", async () => {
    await signIn();
    await addToCart(BAG, 1);
    await logout(post("/api/auth/logout"), noContext);
    clearCookies();

    await addToCart(BAG, 1);
    await signIn();

    const remaining = [...db.carts.values()];
    expect(remaining).toHaveLength(1);
    expect(remaining[0].userId).toBe("usr_demo");
    expect(readCookie("rs_cart")?.value).toBe(remaining[0].id);
  });

  it("adopts the guest cart on registration too", async () => {
    await addToCart(BAG, 2);
    await register(
      post("/api/auth/register", {
        email: "nowy@example.com",
        password: "Haslo123",
        firstName: "Ala",
        lastName: "Kowalska",
      }),
      noContext,
    );

    expect(quantityOf(await currentCart(), BAG)).toBe(2);
  });
});

describe("cart isolation after logout", () => {
  /**
   * The cart cookie still points at the account cart right after logging out;
   * a guest must not be able to read it.
   */
  it("does not show the account cart to a signed-out visitor", async () => {
    await signIn();
    await addToCart(BAG, 2);
    await logout(post("/api/auth/logout"), noContext);

    expect((await currentCart()).items).toEqual([]);
  });

  it("does not leak one account's cart into another's", async () => {
    await signIn();
    await addToCart(BAG, 2);
    await logout(post("/api/auth/logout"), noContext);
    clearCookies();

    await register(
      post("/api/auth/register", {
        email: "ktos.inny@example.com",
        password: "Haslo123",
        firstName: "Ktoś",
        lastName: "Inny",
      }),
      noContext,
    );

    expect((await currentCart()).items).toEqual([]);
  });
});
