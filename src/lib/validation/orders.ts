/* -------------------------------------------------------------------------- */
/*  Checkout — request/form schema                                            */
/* -------------------------------------------------------------------------- */

import { z } from "zod";

import { PAYMENT_METHODS } from "@/lib/db/types";

import {
  addressSchema,
  emailSchema,
  phoneSchema,
  requiredText,
} from "./common";

export const orderCustomerSchema = z.object({
  firstName: requiredText("Imię", 60),
  lastName: requiredText("Nazwisko", 60),
  email: emailSchema,
  phone: phoneSchema,
  company: z.string().trim().max(120).optional(),
});

export const createOrderSchema = z.object({
  customer: orderCustomerSchema,
  shippingAddress: addressSchema,
  /** Omitted when the customer bills to the shipping address. */
  billingAddress: addressSchema.optional(),
  paymentMethod: z.enum(PAYMENT_METHODS, {
    error: "Wybierz metodę płatności.",
  }),
  notes: z.string().trim().max(1000).optional(),
});
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

/* -------------------------------------------------------------------------- */
/*  Checkout form                                                             */
/*                                                                            */
/*  The form adds one field the API does not need: a "bill to the shipping    */
/*  address" toggle. It is resolved away before the request is sent.          */
/* -------------------------------------------------------------------------- */

/**
 * The billing fields are always mounted in form state (react-hook-form keeps
 * registered values around), so they start out as empty strings. Validating
 * them with `addressSchema` unconditionally would fail the whole form on those
 * blanks while the billing fieldset is hidden — an error the user cannot see or
 * fix. So the draft shape accepts anything, and `superRefine` below applies the
 * real rules only when the customer actually asked for a separate address.
 */
const addressDraftSchema = z.object({
  street: z.string(),
  postalCode: z.string(),
  city: z.string(),
  country: z.string(),
});

export const checkoutFormSchema = createOrderSchema
  .omit({ billingAddress: true })
  .extend({
    billingSameAsShipping: z.boolean(),
    billingAddress: addressDraftSchema,
  })
  .superRefine((data, ctx) => {
    if (data.billingSameAsShipping) return;

    const result = addressSchema.safeParse(data.billingAddress);
    if (result.success) return;

    // Re-path each issue under `billingAddress` so it lands on the right input.
    for (const issue of result.error.issues) {
      ctx.addIssue({ ...issue, path: ["billingAddress", ...issue.path] });
    }
  });
export type CheckoutFormInput = z.input<typeof checkoutFormSchema>;
export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

/**
 * Strip the form-only toggle, resolving it into the request payload.
 * When billing matches shipping the draft address is dropped entirely — the API
 * fills it in from the shipping address.
 */
export function toCreateOrderInput(
  values: CheckoutFormValues,
): CreateOrderInput {
  const { billingSameAsShipping, billingAddress, ...rest } = values;
  return {
    ...rest,
    // Re-validated here so the request only ever carries a complete address.
    billingAddress: billingSameAsShipping
      ? undefined
      : addressSchema.parse(billingAddress),
  };
}
