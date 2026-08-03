import "server-only";

/* -------------------------------------------------------------------------- */
/*  Quote requests repository                                                 */
/*                                                                            */
/*  Mock: enquiries are kept in memory and logged to the server console. There */
/*  is no SMTP or CRM integration — nothing leaves the process.               */
/* -------------------------------------------------------------------------- */

import { clone, db, nowIso } from "../store";
import type { Quote } from "../types";

export type CreateQuoteData = Omit<Quote, "id" | "createdAt">;

export const quotesRepo = {
  async create(data: CreateQuoteData): Promise<Quote> {
    const quote: Quote = {
      ...data,
      id: `qte_${crypto.randomUUID()}`,
      createdAt: nowIso(),
    };
    db.quotes.push(quote);
    return clone(quote);
  },

  async list(): Promise<Quote[]> {
    return clone(db.quotes);
  },
};
