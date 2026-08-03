import "server-only";

/* -------------------------------------------------------------------------- */
/*  Orders repository                                                         */
/* -------------------------------------------------------------------------- */

import { clone, db, nowIso } from "../store";
import type { Order } from "../types";
import type { Page } from "./products";

export type CreateOrderData = Omit<Order, "id" | "number" | "createdAt">;

/** `RS-2026-000123` — year of creation plus a zero-padded sequence. */
function formatOrderNumber(sequence: number): string {
  const year = new Date().getFullYear();
  return `RS-${year}-${String(sequence).padStart(6, "0")}`;
}

export const ordersRepo = {
  async create(data: CreateOrderData): Promise<Order> {
    db.orderSequence += 1;

    const order: Order = {
      ...data,
      id: `ord_${crypto.randomUUID()}`,
      number: formatOrderNumber(db.orderSequence),
      createdAt: nowIso(),
    };

    db.orders.set(order.id, order);
    return clone(order);
  },

  async findById(id: string): Promise<Order | null> {
    const order = db.orders.get(id);
    return order ? clone(order) : null;
  },

  /** A user's orders, newest first. */
  async listByUser(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<Page<Order>> {
    const all = [...db.orders.values()]
      .filter((order) => order.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const total = all.length;
    const totalPages = total === 0 ? 0 : Math.ceil(total / perPage);
    const start = (page - 1) * perPage;

    return {
      items: clone(all.slice(start, start + perPage)),
      total,
      page,
      perPage,
      totalPages,
    };
  },
};
