import type { NextRequest } from "next/server";

import { parseBody, route } from "@/lib/api/handler";
import { enforceRateLimit, RATE_LIMITS } from "@/lib/api/rate-limit";
import { ok } from "@/lib/api/response";
import { productsRepo } from "@/lib/db/repositories/products";
import { quotesRepo } from "@/lib/db/repositories/quotes";
import { createQuoteSchema } from "@/lib/validation/quotes";

/**
 * POST /api/quotes — B2B enquiry for individually priced equipment.
 *
 * MOCK: the enquiry is stored in memory and logged to the server console.
 * No e-mail is sent and nothing leaves the process.
 */
export const POST = route(async (request: NextRequest) => {
  enforceRateLimit(request, RATE_LIMITS.quotes);

  const input = await parseBody(request, createQuoteSchema);

  // Silently drop a product reference that does not resolve — the enquiry
  // itself is still worth keeping.
  const product = input.productId
    ? await productsRepo.findById(input.productId)
    : null;

  const quote = await quotesRepo.create({
    name: input.name,
    company: input.company,
    email: input.email,
    phone: input.phone,
    productId: product?.id,
    message: input.message,
    type: input.type,
  });

  console.info(
    `\n[RING-SPORT] Nowe zapytanie ofertowe ${quote.id}\n` +
      `[RING-SPORT] ${quote.name}${quote.company ? ` (${quote.company})` : ""} · ${quote.email} · ${quote.phone}\n` +
      `[RING-SPORT] Rodzaj: ${quote.type}${product ? ` · Produkt: ${product.name}` : ""}\n` +
      `[RING-SPORT] ${quote.message}\n`,
  );

  return ok(
    {
      id: quote.id,
      message:
        "Dziękujemy za zapytanie. Odezwiemy się z wyceną na podany kontakt.",
    },
    { status: 201 },
  );
});
