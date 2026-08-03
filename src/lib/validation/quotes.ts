/* -------------------------------------------------------------------------- */
/*  B2B quote requests — request/form schema                                  */
/* -------------------------------------------------------------------------- */

import { z } from "zod";

import { QUOTE_TYPES } from "@/lib/db/types";

import { emailSchema, phoneSchema, requiredText } from "./common";

export const createQuoteSchema = z.object({
  name: requiredText("Imię i nazwisko", 120),
  company: z.string().trim().max(120).optional(),
  email: emailSchema,
  phone: phoneSchema,
  /** Set when the enquiry starts from a product page. */
  productId: z.string().trim().max(80).optional(),
  message: z
    .string({ error: "Napisz kilka słów o projekcie." })
    .trim()
    .min(10, { error: "Wiadomość musi mieć co najmniej 10 znaków." })
    .max(2000, { error: "Wiadomość może mieć maksymalnie 2000 znaków." }),
  type: z.enum(QUOTE_TYPES, { error: "Wybierz rodzaj zapytania." }),
});
export type CreateQuoteInput = z.infer<typeof createQuoteSchema>;

/** Human labels for the quote type selector. */
export const QUOTE_TYPE_LABELS: Record<
  (typeof QUOTE_TYPES)[number],
  string
> = {
  ring: "Ring bokserski",
  klatka: "Klatka MMA",
  "wyposazenie-sali": "Wyposażenie sali",
  hurt: "Zamówienie hurtowe",
};
