import "server-only";

/* -------------------------------------------------------------------------- */
/*  JWT — access & refresh tokens                                             */
/*                                                                            */
/*  Signed with HS256 via `jose`. Two token types share one secret and are    */
/*  told apart by the `typ` claim, so a refresh token can never be replayed   */
/*  as an access token.                                                       */
/* -------------------------------------------------------------------------- */

import { jwtVerify, SignJWT, type JWTPayload } from "jose";

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes
export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

const ISSUER = "ring-sport";
const ALGORITHM = "HS256";

/** Dev-only fallback so the prototype runs with no environment set up. */
const DEV_SECRET = "ring-sport-dev-secret-do-not-use-in-production";

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "AUTH_SECRET is required in production — set it before starting the server.",
      );
    }
    return new TextEncoder().encode(DEV_SECRET);
  }

  return new TextEncoder().encode(secret);
}

export type TokenType = "access" | "refresh";

export type SessionClaims = {
  userId: string;
  type: TokenType;
  /** Issued-at, seconds since epoch. Compared against `user.sessionsValidFrom`. */
  issuedAt: number;
};

type RingSportJwt = JWTPayload & { typ?: TokenType };

export async function signToken(
  userId: string,
  type: TokenType,
): Promise<string> {
  const ttl =
    type === "access" ? ACCESS_TOKEN_TTL_SECONDS : REFRESH_TOKEN_TTL_SECONDS;

  return new SignJWT({ typ: type })
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${ttl}s`)
    .sign(getSecret());
}

/**
 * Verify a token and confirm it is of the expected type.
 * Returns `null` for anything invalid — expired, tampered with, or the wrong
 * type — so callers can treat every failure as "not signed in".
 */
export async function verifyToken(
  token: string,
  expected: TokenType,
): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify<RingSportJwt>(token, getSecret(), {
      issuer: ISSUER,
      algorithms: [ALGORITHM],
    });

    if (payload.typ !== expected) return null;
    if (!payload.sub || typeof payload.iat !== "number") return null;

    return { userId: payload.sub, type: expected, issuedAt: payload.iat };
  } catch {
    return null;
  }
}
