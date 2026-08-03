import "server-only";

/* -------------------------------------------------------------------------- */
/*  Rate limiting — in-memory, per IP                                         */
/*                                                                            */
/*  Enough to slow down brute-forcing the demo. A real deployment behind more */
/*  than one instance needs shared storage; the interface would not change.   */
/* -------------------------------------------------------------------------- */

import type { NextRequest } from "next/server";

import { apiErrors } from "./errors";

type Bucket = { count: number; resetAt: number };

/** Survives Fast Refresh, exactly like the main store. */
const globalForLimiter = globalThis as unknown as {
  __ringSportRateLimiter?: Map<string, Bucket>;
};

const buckets: Map<string, Bucket> = (globalForLimiter.__ringSportRateLimiter ??=
  new Map());

export type RateLimitRule = {
  /** Bucket name, so two endpoints do not share a counter. */
  name: string;
  limit: number;
  windowMs: number;
};

export const RATE_LIMITS = {
  quotes: { name: "quotes", limit: 5, windowMs: 10 * 60 * 1000 },
  register: { name: "register", limit: 5, windowMs: 10 * 60 * 1000 },
  forgotPassword: { name: "forgot-password", limit: 5, windowMs: 10 * 60 * 1000 },
} as const satisfies Record<string, RateLimitRule>;

/**
 * Best-effort client IP. Behind a proxy the first `x-forwarded-for` hop is the
 * client; locally there is no such header, so everything shares one bucket.
 */
function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}

/** Drop expired buckets so a long-running dev server does not grow forever. */
function sweep(now: number): void {
  if (buckets.size < 500) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/**
 * Count this request against `rule`. Throws `RATE_LIMITED` once the window is
 * exhausted; the window is fixed and starts at the first request in it.
 */
export function enforceRateLimit(
  request: NextRequest,
  rule: RateLimitRule,
): void {
  const now = Date.now();
  sweep(now);

  const key = `${rule.name}:${clientIp(request)}`;
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + rule.windowMs });
    return;
  }

  bucket.count += 1;
  if (bucket.count > rule.limit) {
    const minutes = Math.max(1, Math.ceil((bucket.resetAt - now) / 60_000));
    throw apiErrors.rateLimited(
      `Zbyt wiele prób. Spróbuj ponownie za ${minutes} min.`,
    );
  }
}
