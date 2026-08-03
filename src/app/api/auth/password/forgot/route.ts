import type { NextRequest } from "next/server";

import { parseBody, route } from "@/lib/api/handler";
import { enforceRateLimit, RATE_LIMITS } from "@/lib/api/rate-limit";
import { ok } from "@/lib/api/response";
import { tokensRepo } from "@/lib/db/repositories/tokens";
import { usersRepo } from "@/lib/db/repositories/users";
import { forgotPasswordSchema } from "@/lib/validation/auth";

const GENERIC_MESSAGE =
  "Jeśli konto o tym adresie istnieje, wysłaliśmy na nie link do zmiany hasła.";

/**
 * POST /api/auth/password/forgot
 *
 * MOCK: there is no SMTP. The reset link is printed to the server console and,
 * outside production, echoed in the response so the flow can be tested.
 *
 * Always responds 200 — a different answer for a known and an unknown address
 * would turn this endpoint into an account-existence oracle.
 */
export const POST = route(async (request: NextRequest) => {
  enforceRateLimit(request, RATE_LIMITS.forgotPassword);

  const { email } = await parseBody(request, forgotPasswordSchema);
  const user = await usersRepo.findByEmail(email);

  if (!user) return ok({ message: GENERIC_MESSAGE });

  const token = await tokensRepo.createPasswordReset(user.id);
  const link = `${request.nextUrl.origin}/pl/ustaw-nowe-haslo?token=${token.token}`;

  console.info(
    `\n[RING-SPORT] Reset hasła dla ${user.email}\n[RING-SPORT] Link (ważny 30 min): ${link}\n`,
  );

  const isProduction = process.env.NODE_ENV === "production";

  return ok({
    message: GENERIC_MESSAGE,
    // Development convenience only — never exposed in a production build.
    ...(isProduction ? {} : { devToken: token.token, devResetUrl: link }),
  });
});
