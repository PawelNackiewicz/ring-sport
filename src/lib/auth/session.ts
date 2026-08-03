import "server-only";

/* -------------------------------------------------------------------------- */
/*  Session resolution                                                        */
/*                                                                            */
/*  `getSession()` is the single place that turns cookies into a user. It is  */
/*  safe to call from Server Components (it only reads cookies) as well as    */
/*  from Route Handlers.                                                      */
/* -------------------------------------------------------------------------- */

import { usersRepo } from "@/lib/db/repositories/users";
import type { User } from "@/lib/db/types";

import { COOKIE, readCookie, setSessionCookies } from "./cookies";
import { signToken, verifyToken } from "./jwt";

/**
 * A token issued before the user's `sessionsValidFrom` is stale — that marker
 * is bumped on password change/reset, which logs every other device out.
 */
function isTokenStale(issuedAtSeconds: number, user: User): boolean {
  // No slack: a second of tolerance here would keep tokens alive across the
  // very password change that is meant to kill them, and it buys nothing —
  // the device that performed the change is re-issued a fresh pair explicitly.
  //
  // A token minted in the same second as the change does survive, because JWT
  // `iat` only has one-second resolution. That sub-second window is inherent to
  // the format; widening it deliberately is not.
  return issuedAtSeconds < Math.floor(Date.parse(user.sessionsValidFrom) / 1000);
}

export type Session = { user: User };

/** The signed-in user, or `null`. Never throws. */
export async function getSession(): Promise<Session | null> {
  const accessToken = await readCookie(COOKIE.access);
  if (!accessToken) return null;

  const claims = await verifyToken(accessToken, "access");
  if (!claims) return null;

  const user = await usersRepo.findById(claims.userId);
  if (!user) return null;
  if (isTokenStale(claims.issuedAt, user)) return null;

  return { user };
}

/**
 * Mint a fresh pair of tokens and write them to the response cookies.
 * Used by register, login and refresh.
 */
export async function startSession(userId: string): Promise<void> {
  const [accessToken, refreshToken] = await Promise.all([
    signToken(userId, "access"),
    signToken(userId, "refresh"),
  ]);
  await setSessionCookies({ accessToken, refreshToken });
}

/**
 * Exchange a valid refresh cookie for a new token pair.
 * Returns the user on success, `null` when the refresh token is missing,
 * invalid, expired or stale.
 */
export async function refreshSession(): Promise<User | null> {
  const refreshToken = await readCookie(COOKIE.refresh);
  if (!refreshToken) return null;

  const claims = await verifyToken(refreshToken, "refresh");
  if (!claims) return null;

  const user = await usersRepo.findById(claims.userId);
  if (!user) return null;
  if (isTokenStale(claims.issuedAt, user)) return null;

  await startSession(user.id);
  return user;
}
