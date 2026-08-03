import type { NextRequest } from "next/server";

import { parseBody, route } from "@/lib/api/handler";
import { apiErrors } from "@/lib/api/errors";
import { enforceRateLimit, RATE_LIMITS } from "@/lib/api/rate-limit";
import { ok } from "@/lib/api/response";
import { hashPassword } from "@/lib/auth/password";
import { startSession } from "@/lib/auth/session";
import { usersRepo } from "@/lib/db/repositories/users";
import { toPublicUser } from "@/lib/db/types";
import { mergeGuestCartOnLogin } from "@/lib/shop/cart-service";
import { registerSchema } from "@/lib/validation/auth";

// POST /api/auth/register — create an account, sign in, adopt the guest cart.
export const POST = route(async (request: NextRequest) => {
  enforceRateLimit(request, RATE_LIMITS.register);

  const input = await parseBody(request, registerSchema);

  const existing = await usersRepo.findByEmail(input.email);
  if (existing) throw apiErrors.emailTaken();

  const user = await usersRepo.create({
    email: input.email,
    passwordHash: await hashPassword(input.password),
    firstName: input.firstName,
    lastName: input.lastName,
    phone: input.phone,
  });

  await startSession(user.id);
  // Whatever the visitor put in the cart before registering follows them in.
  await mergeGuestCartOnLogin(user.id);

  return ok(toPublicUser(user), { status: 201 });
});
