import { beforeEach, vi } from "vitest";

import { clearCookies, cookieJar } from "./cookie-jar";

/**
 * Route handlers reach for cookies through `next/headers`, which only works
 * inside a request. Swapping it for the in-memory jar lets the handlers be
 * called as plain functions while still exercising the real cookie logic.
 */
vi.mock("next/headers", () => ({
  cookies: async () => cookieJar,
  headers: async () => new Headers(),
}));

// Every test starts from a clean store and an empty jar, so ordering between
// tests can never matter.
beforeEach(async () => {
  clearCookies();
  const { resetDb } = await import("@/lib/db/store");
  resetDb();
});
