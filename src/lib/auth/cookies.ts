import "server-only";

/* -------------------------------------------------------------------------- */
/*  Session & cart cookies                                                    */
/*                                                                            */
/*  All three are httpOnly: the browser never reads them, only the server.     */
/*  `.set`/`.delete` are only legal in a Route Handler or Server Function.     */
/* -------------------------------------------------------------------------- */

import { cookies } from "next/headers";

import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_SECONDS,
} from "./jwt";

export const COOKIE = {
  access: "rs_access",
  refresh: "rs_refresh",
  cart: "rs_cart",
  /**
   * Item count only — deliberately NOT httpOnly, so the header badge can render
   * it immediately instead of waiting for `/api/cart`. Carries no cart id and
   * no prices, and the server never trusts it: it is a display hint.
   */
  cartCount: "rs_cart_count",
} as const;

/** Guest carts outlive sessions by design — 30 days. */
export const CART_COOKIE_TTL_SECONDS = 30 * 24 * 60 * 60;

const baseOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

export async function setSessionCookies(tokens: {
  accessToken: string;
  refreshToken: string;
}): Promise<void> {
  const store = await cookies();

  store.set(COOKIE.access, tokens.accessToken, {
    ...baseOptions,
    maxAge: ACCESS_TOKEN_TTL_SECONDS,
  });
  store.set(COOKIE.refresh, tokens.refreshToken, {
    ...baseOptions,
    maxAge: REFRESH_TOKEN_TTL_SECONDS,
  });
}

export async function clearSessionCookies(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE.access);
  store.delete(COOKIE.refresh);
}

export async function setCartCookie(cartId: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE.cart, cartId, {
    ...baseOptions,
    maxAge: CART_COOKIE_TTL_SECONDS,
  });
}

export async function clearCartCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE.cart);
  store.delete(COOKIE.cartCount);
}

/**
 * Publish the cart's item count for the header badge.
 *
 * Readable by the browser (no `httpOnly`) so the badge paints from the cookie
 * on first render, with no network round trip and no pop-in. A count of zero
 * removes the cookie, which is also the signal the client uses to skip the
 * `/api/cart` fetch entirely.
 */
export async function setCartCountCookie(count: number): Promise<void> {
  const store = await cookies();

  if (count <= 0) {
    store.delete(COOKIE.cartCount);
    return;
  }

  store.set(COOKIE.cartCount, String(count), {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CART_COOKIE_TTL_SECONDS,
  });
}

export async function readCookie(
  name: (typeof COOKIE)[keyof typeof COOKIE],
): Promise<string | undefined> {
  const store = await cookies();
  return store.get(name)?.value;
}
