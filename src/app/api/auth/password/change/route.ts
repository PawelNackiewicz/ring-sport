import type { NextRequest } from "next/server";

import { apiErrors } from "@/lib/api/errors";
import { parseBody, requireAuth, route } from "@/lib/api/handler";
import { ok } from "@/lib/api/response";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { startSession } from "@/lib/auth/session";
import { usersRepo } from "@/lib/db/repositories/users";
import { changePasswordSchema } from "@/lib/validation/auth";

// POST /api/auth/password/change — change the password of the signed-in user.
export const POST = route(async (request: NextRequest) => {
  const user = await requireAuth();
  const input = await parseBody(request, changePasswordSchema);

  const matches = await verifyPassword(input.currentPassword, user.passwordHash);
  if (!matches) {
    throw apiErrors.validation("Obecne hasło jest nieprawidłowe.", {
      currentPassword: "Obecne hasło jest nieprawidłowe.",
    });
  }

  await usersRepo.updatePassword(user.id, await hashPassword(input.newPassword));

  // The change logged every device out, this one included — re-issue tokens so
  // the user who just typed their password stays signed in here.
  await startSession(user.id);

  return ok({ message: "Hasło zostało zmienione." });
});
