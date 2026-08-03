/* -------------------------------------------------------------------------- */
/*  Seed validation                                                           */
/*                                                                            */
/*  The JSON seed is parsed rather than cast. `resolveJsonModule` widens       */
/*  literals (`pricingMode` becomes `string`) and unions the object shapes, so */
/*  a cast would be a lie; parsing gives real types AND catches a malformed    */
/*  seed at startup instead of halfway through a request.                      */
/* -------------------------------------------------------------------------- */

import { z } from "zod";

import { PRICING_MODES } from "../types";

export const productSeedSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    name: z.string().min(1),
    shortDescription: z.string().min(1),
    description: z.string().min(1),
    categorySlug: z.string().min(1),
    price: z.number().int().positive().nullable(),
    pricingMode: z.enum(PRICING_MODES),
    currency: z.literal("PLN"),
    images: z.array(z.string().startsWith("/products/")).min(1),
    stock: z.number().int().min(0),
    sku: z.string().min(1),
    attributes: z.record(z.string(), z.string()),
    tags: z.array(z.string()),
    rating: z
      .object({ average: z.number().min(1).max(5), count: z.number().int().min(0) })
      .optional(),
    createdAt: z.iso.datetime(),
  })
  .refine(
    (product) =>
      product.pricingMode === "quote"
        ? product.price === null
        : product.price !== null,
    { error: "`price` must be null exactly when `pricingMode` is 'quote'." },
  );

export const productsSeedSchema = z.array(productSeedSchema).min(1);

export const categorySeedSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
});

export const categoriesSeedSchema = z.array(categorySeedSchema).min(1);
