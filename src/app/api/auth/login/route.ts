import type { NextRequest } from "next/server";

import { apiErrors } from "@/lib/api/errors";
import { parseBody, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { verifyPassword } from "@/lib/auth/password";
import { startSession } from "@/lib/auth/session";
import { usersRepo } from "@/lib/db/repositories/users";
import { toPublicUser } from "@/lib/db/types";
import { mergeGuestCartOnLogin } from "@/lib/shop/cart-service";
import { loginSchema } from "@/lib/validation/auth";

// POST /api/auth/login — sign in and merge the guest cart into the account one.
export const POST = route(async (request: NextRequest) => {
  const input = await parseBody(request, loginSchema);

  const user = await usersRepo.findByEmail(input.email);

  // Same error whether the account is missing or the password is wrong, so the
  // endpoint cannot be used to enumerate registered addresses.
  if (!user) throw apiErrors.invalidCredentials();

  const passwordMatches = await verifyPassword(input.password, user.passwordHash);
  if (!passwordMatches) throw apiErrors.invalidCredentials();

  await startSession(user.id);
  await mergeGuestCartOnLogin(user.id);

  return ok(toPublicUser(user));
});
