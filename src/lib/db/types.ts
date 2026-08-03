/* -------------------------------------------------------------------------- */
/*  Shop — domain types                                                       */
/*                                                                            */
/*  Single source of truth for everything the pseudo-shop stores. All money   */
/*  is an integer number of grosze (1 zł = 100 gr) so arithmetic never hits   */
/*  floating point rounding. The only exception is the ring/bag configurator, */
/*  which works in whole złoty — its values are converted at the boundary in  */
/*  `lib/*-configurator/to-cart-item.ts`.                                     */
/* -------------------------------------------------------------------------- */

import type { CartItemConfiguration } from "@/lib/cart/types";

/* -------------------------------------------------------------------------- */
/*  Catalog                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * How a product is priced.
 * - `retail` — has a `price` and can be bought online.
 * - `quote`  — configured and priced individually (rings, cages). Shown as
 *   "Cena na telefon"; adding one to the cart is rejected with
 *   `PRODUCT_NOT_PURCHASABLE`.
 */
export type PricingMode = "retail" | "quote";

export const PRICING_MODES = [
  "retail",
  "quote",
] as const satisfies readonly PricingMode[];

export type Rating = {
  /** 1–5, one decimal place. */
  average: number;
  count: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** One or two sentences with concrete data (dimensions, material, weight). */
  shortDescription: string;
  /** 2–4 paragraphs, separated by a blank line. */
  description: string;
  categorySlug: string;
  /** Price in grosze, or `null` when `pricingMode` is `quote`. */
  price: number | null;
  pricingMode: PricingMode;
  currency: "PLN";
  /** Paths under `/public`, e.g. `/products/worki-bokserskie-1.svg`. */
  images: string[];
  stock: number;
  sku: string;
  /** Free-form spec table, e.g. `{ waga: "50 kg", wymiary: "160 x 40 cm" }`. */
  attributes: Record<string, string>;
  /** e.g. `["bestseller", "produkcja-wlasna"]`. Drives badges and filters. */
  tags: string[];
  rating?: Rating;
  /** ISO 8601. Used by the `newest` sort order. */
  createdAt: string;
};

export type Category = {
  slug: string;
  name: string;
  description: string;
  /** Filled in by the repository — never stored in the seed. */
  productCount: number;
};

/** A category exactly as authored in `seed/categories.json`. */
export type CategorySeed = Omit<Category, "productCount">;

/* -------------------------------------------------------------------------- */
/*  Users                                                                     */
/* -------------------------------------------------------------------------- */

export type User = {
  id: string;
  email: string;
  /** bcrypt hash — never leaves the repository layer. */
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone?: string;
  createdAt: string;
  /**
   * Sessions issued before this instant are rejected. Bumped on password
   * change/reset so a leaked refresh token stops working immediately.
   */
  sessionsValidFrom: string;
};

/** A user as exposed over the API — no hash, ever. */
export type PublicUser = Omit<User, "passwordHash" | "sessionsValidFrom">;

/**
 * Deliberately an allow-list rather than a rest-spread: a field added to `User`
 * later stays private until someone adds it here on purpose.
 */
export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    createdAt: user.createdAt,
  };
}

/* -------------------------------------------------------------------------- */
/*  Password reset tokens                                                     */
/* -------------------------------------------------------------------------- */

export type PasswordResetToken = {
  token: string;
  userId: string;
  expiresAt: string;
  usedAt?: string;
};

/* -------------------------------------------------------------------------- */
/*  Cart                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * A made-to-order line coming from a configurator. It carries its own name and
 * estimated price because there is no catalog product behind it.
 */
export type CustomLine = {
  name: string;
  /** Second line under the name, e.g. "20 x 20 ft · podest 90 cm". */
  variantLabel?: string;
  /** Indicative unit price in grosze — always an estimate, never binding. */
  unitPrice: number;
  /** Where clicking the line navigates, e.g. `/konfigurator`. */
  href: string;
  configuration: CartItemConfiguration;
};

export type CartItem = {
  /** Line-item id. Configured lines are never merged, so one per add. */
  id: string;
  /** Catalog product id, or a synthetic id such as `custom-ring`. */
  productId: string;
  quantity: number;
  addedAt: string;
  /** Set only for configurator lines; absent for catalog products. */
  custom?: CustomLine;
};

export type Cart = {
  id: string;
  /** `null` for a guest cart addressed by the `rs_cart` cookie. */
  userId: string | null;
  items: CartItem[];
  updatedAt: string;
};

/* -------------------------------------------------------------------------- */
/*  Cart — read model                                                         */
/* -------------------------------------------------------------------------- */

/** A cart line resolved against the catalog, ready to render. */
export type CartLineView = {
  id: string;
  productId: string;
  quantity: number;
  name: string;
  variantLabel?: string;
  /** Unit price in grosze. */
  unitPrice: number;
  /** `unitPrice * quantity`, in grosze. */
  lineTotal: number;
  image: string;
  sku: string;
  /** Link to the product page or the configurator. */
  href: string;
  /** True for configurator lines: the price is indicative, not binding. */
  isEstimate: boolean;
  /** Units available; `null` for made-to-order lines, which never run out. */
  stock: number | null;
  configuration?: CartItemConfiguration;
};

export type CartSummary = {
  /** Total units across all lines. */
  itemsCount: number;
  /** Sum of line totals, in grosze. */
  subtotal: number;
  /** Flat mock rate, in grosze. */
  shippingCost: number;
  /** `subtotal + shippingCost`, in grosze. */
  total: number;
  /** True when any line is a configurator estimate. */
  hasEstimates: boolean;
};

export type CartView = {
  id: string;
  items: CartLineView[];
  summary: CartSummary;
  /**
   * Polish-language notices produced while re-validating the cart, e.g. a line
   * trimmed to the available stock or dropped because the product is gone.
   */
  warnings: string[];
};

/* -------------------------------------------------------------------------- */
/*  Orders                                                                    */
/* -------------------------------------------------------------------------- */

export type PaymentMethod = "card" | "transfer" | "cod";

export const PAYMENT_METHODS = [
  "card",
  "transfer",
  "cod",
] as const satisfies readonly PaymentMethod[];

/** Mock lifecycle: `card` settles instantly, everything else stays `pending`. */
export type OrderStatus = "pending" | "paid" | "cancelled";

export type Address = {
  street: string;
  postalCode: string;
  city: string;
  country: string;
};

export type OrderCustomer = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company?: string;
};

/**
 * Frozen copy of a cart line at purchase time. Deliberately not a reference to
 * `Product` — later catalog edits must not rewrite past orders.
 */
export type OrderItem = {
  productId: string;
  name: string;
  variantLabel?: string;
  sku: string;
  /** Unit price in grosze as charged. */
  unitPrice: number;
  quantity: number;
  /** `unitPrice * quantity`, in grosze. */
  lineTotal: number;
  image: string;
  /** True when the price was a configurator estimate rather than a list price. */
  isEstimate: boolean;
  configuration?: CartItemConfiguration;
};

export type Order = {
  id: string;
  /** Human-facing number, e.g. `RS-2026-000123`. */
  number: string;
  /** `null` for a guest checkout. */
  userId: string | null;
  status: OrderStatus;
  customer: OrderCustomer;
  shippingAddress: Address;
  billingAddress: Address;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  /** All in grosze. */
  subtotal: number;
  shippingCost: number;
  total: number;
  /** True when at least one line was priced from a configurator estimate. */
  hasEstimates: boolean;
  notes?: string;
  createdAt: string;
};

/* -------------------------------------------------------------------------- */
/*  B2B quote requests                                                        */
/* -------------------------------------------------------------------------- */

export type QuoteType = "ring" | "klatka" | "wyposazenie-sali" | "hurt";

export const QUOTE_TYPES = [
  "ring",
  "klatka",
  "wyposazenie-sali",
  "hurt",
] as const satisfies readonly QuoteType[];

export type Quote = {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone: string;
  /** Catalog product the enquiry is about, when it started on a product page. */
  productId?: string;
  message: string;
  type: QuoteType;
  createdAt: string;
};
