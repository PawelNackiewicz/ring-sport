import "server-only";

/* -------------------------------------------------------------------------- */
/*  In-memory store                                                           */
/*                                                                            */
/*  There is no database. Products and categories are loaded from the JSON     */
/*  seed at startup; users, carts, orders, tokens and quotes live only in      */
/*  process memory and are LOST ON EVERY SERVER RESTART. That is deliberate    */
/*  for this prototype — see README.                                          */
/*                                                                            */
/*  Everything here is private to `lib/db/repositories/*`. Route handlers and  */
/*  components must go through a repository, so swapping this for Prisma is a  */
/*  change to one folder.                                                     */
/* -------------------------------------------------------------------------- */

import { SHIPPING } from "@/lib/shop/shipping";

import categoriesSeed from "./seed/categories.json";
import {
  createDemoOrders,
  createDemoUser,
  DEMO_ORDER_SEQUENCE,
} from "./seed/demo";
import productsSeed from "./seed/products.json";
import { categoriesSeedSchema, productsSeedSchema } from "./seed/schema";
import type {
  Cart,
  CategorySeed,
  Order,
  PasswordResetToken,
  Product,
  Quote,
  User,
} from "./types";

export type Db = {
  products: Product[];
  categories: CategorySeed[];
  users: Map<string, User>;
  /** Carts keyed by cart id (the value of the `rs_cart` cookie). */
  carts: Map<string, Cart>;
  orders: Map<string, Order>;
  passwordResetTokens: Map<string, PasswordResetToken>;
  quotes: Quote[];
  /** Monotonic counter behind order numbers, e.g. `RS-2026-000123`. */
  orderSequence: number;
};

/** Cross-record checks the per-record schema cannot express. */
function assertSeedIntegrity(products: Product[], categories: CategorySeed[]) {
  const categorySlugs = new Set(categories.map((category) => category.slug));
  const seenSlugs = new Set<string>();
  const seenIds = new Set<string>();

  for (const product of products) {
    if (seenSlugs.has(product.slug)) {
      throw new Error(`Seed: duplicate product slug "${product.slug}".`);
    }
    seenSlugs.add(product.slug);

    if (seenIds.has(product.id)) {
      throw new Error(`Seed: duplicate product id "${product.id}".`);
    }
    seenIds.add(product.id);

    if (!categorySlugs.has(product.categorySlug)) {
      throw new Error(
        `Seed: product "${product.slug}" points at unknown category "${product.categorySlug}".`,
      );
    }
  }
}

function createDb(): Db {
  // Parsed, not cast — see `seed/schema.ts` for why.
  const products = productsSeedSchema.parse(productsSeed);
  const categories = categoriesSeedSchema.parse(categoriesSeed);

  assertSeedIntegrity(products, categories);

  const demoUser = createDemoUser();
  const demoOrders = createDemoOrders(products, SHIPPING);

  return {
    products,
    categories,
    users: new Map([[demoUser.id, demoUser]]),
    carts: new Map(),
    orders: new Map(demoOrders.map((order) => [order.id, order])),
    passwordResetTokens: new Map(),
    quotes: [],
    orderSequence: DEMO_ORDER_SEQUENCE,
  };
}

/**
 * Survive Fast Refresh: in dev the module graph is re-evaluated on every edit,
 * and without this the cart you just filled would vanish on each save.
 */
const globalForDb = globalThis as unknown as { __ringSportDb?: Db };

export const db: Db = (globalForDb.__ringSportDb ??= createDb());

/**
 * Restore the store to its seeded state.
 *
 * Used by the test suite so each test starts from the same data. The contents
 * are replaced in place rather than the binding being reassigned, so every
 * module that already imported `db` keeps pointing at the live object.
 */
export function resetDb(): void {
  Object.assign(db, createDb());
}

/* -------------------------------------------------------------------------- */
/*  Shared helpers                                                            */
/* -------------------------------------------------------------------------- */

export function nowIso(): string {
  return new Date().toISOString();
}

/**
 * Repositories hand out copies so a caller mutating a returned object cannot
 * corrupt the store — the same guarantee a real database gives you for free.
 */
export function clone<T>(value: T): T {
  return structuredClone(value);
}
