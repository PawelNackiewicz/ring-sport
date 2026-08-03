/* -------------------------------------------------------------------------- */
/*  Cart — request schemas                                                    */
/* -------------------------------------------------------------------------- */

import { z } from "zod";

/** Guard-rail against a fat-fingered quantity; stock is checked separately. */
export const MAX_LINE_QUANTITY = 99;

const quantity = z
  .number({ error: "Podaj ilość." })
  .int({ error: "Ilość musi być liczbą całkowitą." })
  .max(MAX_LINE_QUANTITY, {
    error: `Maksymalna ilość w jednej pozycji to ${MAX_LINE_QUANTITY} szt.`,
  });

export const addCartItemSchema = z.object({
  productId: z
    .string({ error: "Brak identyfikatora produktu." })
    .min(1, { error: "Brak identyfikatora produktu." }),
  quantity: quantity.positive({ error: "Ilość musi być większa od zera." }),
});
export type AddCartItemInput = z.infer<typeof addCartItemSchema>;

/** `0` is allowed here and removes the line. */
export const updateCartItemSchema = z.object({
  quantity: quantity.min(0, { error: "Ilość nie może być ujemna." }),
});
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
