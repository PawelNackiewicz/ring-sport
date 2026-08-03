/* -------------------------------------------------------------------------- */
/*  DEMO DATA — mock                                                          */
/*                                                                            */
/*  A test account and a few past orders so the account area is not empty on  */
/*  a fresh start. None of this describes a real customer or a real purchase; */
/*  it is wiped on every server restart along with the rest of the store.     */
/* -------------------------------------------------------------------------- */

import type { Order, OrderItem, Product, User } from "../types";

/** Demo credentials, documented in the README: test@ring-sport.pl / Test1234! */
export const DEMO_EMAIL = "test@ring-sport.pl";
export const DEMO_PASSWORD = "Test1234!";

/**
 * bcrypt hash of `DEMO_PASSWORD` at cost 10, pre-computed because the store is
 * built synchronously at module load. Regenerate with:
 *   node -e "console.log(require('bcryptjs').hashSync('Test1234!', 10))"
 */
const DEMO_PASSWORD_HASH =
  "$2b$10$cs3lQ8pm/3ml6ipa0qD1QOfuFDGrtHkzecChXOmvp39cSIKOyn74O";

export const DEMO_USER_ID = "usr_demo";

export function createDemoUser(): User {
  return {
    id: DEMO_USER_ID,
    email: DEMO_EMAIL,
    passwordHash: DEMO_PASSWORD_HASH,
    firstName: "Jan",
    lastName: "Testowy",
    phone: "600 100 200",
    createdAt: "2026-01-15T10:12:00.000Z",
    sessionsValidFrom: "2026-01-15T10:12:00.000Z",
  };
}

const demoCustomer = {
  firstName: "Jan",
  lastName: "Testowy",
  email: DEMO_EMAIL,
  phone: "600 100 200",
} as const;

const demoAddress = {
  street: "Przykładowa 7/2",
  postalCode: "45-001",
  city: "Opole",
  country: "Polska",
} as const;

/** One order line built from a real catalog entry, so prices stay consistent. */
function lineFrom(product: Product, quantity: number): OrderItem {
  const unitPrice = product.price ?? 0;
  return {
    productId: product.id,
    name: product.name,
    sku: product.sku,
    unitPrice,
    quantity,
    lineTotal: unitPrice * quantity,
    image: product.images[0],
    isEstimate: false,
  };
}

/** Same rule as the live cart — kept in sync via `SHIPPING` in shipping.ts. */
function shippingFor(subtotal: number, flat: number, threshold: number): number {
  return subtotal >= threshold ? 0 : flat;
}

type DemoOrderSpec = {
  id: string;
  number: string;
  status: Order["status"];
  paymentMethod: Order["paymentMethod"];
  createdAt: string;
  /** Product slugs with quantities. */
  lines: { slug: string; quantity: number }[];
  notes?: string;
};

const demoOrderSpecs: DemoOrderSpec[] = [
  {
    id: "ord_demo_1",
    number: "RS-2026-000001",
    status: "paid",
    paymentMethod: "card",
    createdAt: "2026-02-03T11:24:00.000Z",
    lines: [
      { slug: "worek-bokserski-super-160x40-50kg", quantity: 1 },
      { slug: "belka-sufitowa-do-workow", quantity: 1 },
    ],
  },
  {
    id: "ord_demo_2",
    number: "RS-2026-000002",
    status: "paid",
    paymentMethod: "transfer",
    createdAt: "2026-04-18T09:02:00.000Z",
    lines: [
      { slug: "rekawice-sparingowe-skora-naturalna", quantity: 2 },
      { slug: "bandaze-bokserskie-450cm", quantity: 4 },
      { slug: "kask-bokserski-treningowy", quantity: 2 },
    ],
    notes: "Proszę o fakturę na dane klubu.",
  },
  {
    id: "ord_demo_3",
    number: "RS-2026-000003",
    status: "pending",
    paymentMethod: "cod",
    createdAt: "2026-07-09T16:47:00.000Z",
    lines: [{ slug: "mata-promat-ring-sport-4cm", quantity: 12 }],
  },
];

/**
 * Build the demo orders against the loaded catalog.
 * Returns them oldest-first; the repository sorts on read.
 */
export function createDemoOrders(
  products: Product[],
  shipping: { flatRate: number; freeFrom: number },
): Order[] {
  const bySlug = new Map(products.map((product) => [product.slug, product]));

  return demoOrderSpecs.map((spec) => {
    const items = spec.lines.map(({ slug, quantity }) => {
      const product = bySlug.get(slug);
      if (!product) {
        throw new Error(`Demo order ${spec.number} references unknown "${slug}".`);
      }
      return lineFrom(product, quantity);
    });

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const shippingCost = shippingFor(subtotal, shipping.flatRate, shipping.freeFrom);

    return {
      id: spec.id,
      number: spec.number,
      userId: DEMO_USER_ID,
      status: spec.status,
      customer: { ...demoCustomer },
      shippingAddress: { ...demoAddress },
      billingAddress: { ...demoAddress },
      paymentMethod: spec.paymentMethod,
      items,
      subtotal,
      shippingCost,
      total: subtotal + shippingCost,
      hasEstimates: false,
      notes: spec.notes,
      createdAt: spec.createdAt,
    } satisfies Order;
  });
}

/** Highest demo order number, so live orders continue the sequence. */
export const DEMO_ORDER_SEQUENCE = demoOrderSpecs.length;
