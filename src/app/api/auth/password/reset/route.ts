import type { NextRequest } from "next/server";

import { apiErrors } from "@/lib/api/errors";
import { parseBody, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { clearSessionCookies } from "@/lib/auth/cookies";
import { hashPassword } from "@/lib/auth/password";
import { tokensRepo } from "@/lib/db/repositories/tokens";
import { usersRepo } from "@/lib/db/repositories/users";
import { resetPasswordSchema } from "@/lib/validation/auth";

// POST /api/auth/password/reset — consume a reset token and set a new password.
export const POST = route(async (request: NextRequest) => {
  const input = await parseBody(request, resetPasswordSchema);

  const token = await tokensRepo.findPasswordReset(input.token);
  if (!token || token.usedAt) throw apiErrors.tokenInvalid();
  if (Date.parse(token.expiresAt) <= Date.now()) throw apiErrors.tokenExpired();

  const user = await usersRepo.findById(token.userId);
  if (!user) throw apiErrors.tokenInvalid();

  // Bumps `sessionsValidFrom`, which invalidates every token issued so far.
  await usersRepo.updatePassword(user.id, await hashPassword(input.password));

  await tokensRepo.markUsed(token.token);
  // Any other link mailed earlier stops working too.
  await tokensRepo.invalidateAllForUser(user.id);

  await clearSessionCookies();

  return ok({
    message: "Hasło zostało zmienione. Możesz się teraz zalogować.",
  });
});
