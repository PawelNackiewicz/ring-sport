import "server-only";

/* -------------------------------------------------------------------------- */
/*  Products & categories repository                                          */
/*                                                                            */
/*  Read-mostly: the catalog comes from the JSON seed. `stock` is the one      */
/*  mutable field, decremented when an order is placed.                        */
/* -------------------------------------------------------------------------- */

import type { ProductQuery } from "@/lib/validation/catalog";

import { clone, db } from "../store";
import type { Category, Product } from "../types";

export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
};

/* -------------------------------------------------------------------------- */
/*  Filtering & sorting                                                       */
/* -------------------------------------------------------------------------- */

function matchesQuery(product: Product, query: ProductQuery): boolean {
  if (query.category && product.categorySlug !== query.category) return false;

  if (query.q) {
    const needle = query.q.toLowerCase();
    const haystack =
      `${product.name} ${product.shortDescription} ${product.sku}`.toLowerCase();
    if (!haystack.includes(needle)) return false;
  }

  if (query.tags?.length) {
    const hasEvery = query.tags.every((tag) => product.tags.includes(tag));
    if (!hasEvery) return false;
  }

  if (query.inStock !== undefined) {
    // Quote-priced products are made to order: they are never "out of stock",
    // but they are not stocked either, so an in-stock filter excludes them.
    const available = product.pricingMode === "retail" && product.stock > 0;
    if (available !== query.inStock) return false;
  }

  // Price bounds only apply to priced products; quote-priced ones are excluded
  // as soon as either bound is set, since they cannot be compared.
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    if (product.price === null) return false;
    if (query.minPrice !== undefined && product.price < query.minPrice) return false;
    if (query.maxPrice !== undefined && product.price > query.maxPrice) return false;
  }

  return true;
}

/** Quote-priced products always sort last — they have no price to compare. */
function byPrice(a: Product, b: Product, direction: 1 | -1): number {
  if (a.price === null && b.price === null) return 0;
  if (a.price === null) return 1;
  if (b.price === null) return -1;
  return (a.price - b.price) * direction;
}

function sortProducts(items: Product[], sort: ProductQuery["sort"]): Product[] {
  const sorted = [...items];
  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => byPrice(a, b, 1));
    case "price-desc":
      return sorted.sort((a, b) => byPrice(a, b, -1));
    case "newest":
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "name-asc":
      return sorted.sort((a, b) => a.name.localeCompare(b.name, "pl"));
    default:
      // Stable catalog order: seed order, which groups products by category.
      return sorted;
  }
}

/* -------------------------------------------------------------------------- */
/*  Repository                                                                */
/* -------------------------------------------------------------------------- */

export const productsRepo = {
  async search(query: ProductQuery): Promise<Page<Product>> {
    const filtered = db.products.filter((product) => matchesQuery(product, query));
    const sorted = sortProducts(filtered, query.sort);

    const total = sorted.length;
    const totalPages = total === 0 ? 0 : Math.ceil(total / query.perPage);
    const start = (query.page - 1) * query.perPage;

    return {
      items: clone(sorted.slice(start, start + query.perPage)),
      total,
      page: query.page,
      perPage: query.perPage,
      totalPages,
    };
  },

  async findBySlug(slug: string): Promise<Product | null> {
    const product = db.products.find((item) => item.slug === slug);
    return product ? clone(product) : null;
  },

  /** Every slug in the catalog — used to prerender the product pages. */
  async listSlugs(): Promise<string[]> {
    return db.products.map((product) => product.slug);
  },

  async findById(id: string): Promise<Product | null> {
    const product = db.products.find((item) => item.id === id);
    return product ? clone(product) : null;
  },

  async findManyByIds(ids: string[]): Promise<Map<string, Product>> {
    const wanted = new Set(ids);
    const found = db.products.filter((product) => wanted.has(product.id));
    return new Map(found.map((product) => [product.id, clone(product)]));
  },

  /** Up to `limit` other products from the same category. */
  async findRelated(product: Product, limit: number): Promise<Product[]> {
    const related = db.products.filter(
      (item) =>
        item.categorySlug === product.categorySlug && item.id !== product.id,
    );
    return clone(related.slice(0, limit));
  },

  /** Products carrying the `polecany` tag — drives the homepage grid. */
  async findFeatured(limit: number): Promise<Product[]> {
    const featured = db.products.filter((product) =>
      product.tags.includes("polecany"),
    );
    return clone(featured.slice(0, limit));
  },

  /**
   * Reduce stock after a successful checkout. Callers must have verified
   * availability first; this clamps at zero rather than going negative.
   */
  async decrementStock(entries: { productId: string; quantity: number }[]): Promise<void> {
    for (const { productId, quantity } of entries) {
      const product = db.products.find((item) => item.id === productId);
      if (!product) continue;
      product.stock = Math.max(0, product.stock - quantity);
    }
  },
};

export const categoriesRepo = {
  async list(): Promise<Category[]> {
    return db.categories.map((category) => ({
      ...category,
      productCount: db.products.reduce(
        (count, product) =>
          product.categorySlug === category.slug ? count + 1 : count,
        0,
      ),
    }));
  },

  async findBySlug(slug: string): Promise<Category | null> {
    const all = await this.list();
    return all.find((category) => category.slug === slug) ?? null;
  },
};
