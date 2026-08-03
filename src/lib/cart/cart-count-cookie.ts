"use client";

/* -------------------------------------------------------------------------- */
/*  Cart count hint                                                           */
/*                                                                            */
/*  `rs_cart_count` is the one cart cookie the browser may read. It holds the  */
/*  item count and nothing else, so the header badge can paint before          */
/*  `/api/cart` answers — and so a visitor with no cart can skip that request  */
/*  altogether. It is a display hint: the server never trusts it, and the      */
/*  authoritative cart always overwrites whatever it said.                     */
/* -------------------------------------------------------------------------- */

const COOKIE_NAME = "rs_cart_count";

/** Item count from the cookie, or `0` when absent/unreadable. */
export function readCartCountCookie(): number {
  if (typeof document === "undefined") return 0;

  const match = document.cookie.match(
    new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`),
  );
  if (!match) return 0;

  const parsed = Number.parseInt(decodeURIComponent(match[1]), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}
